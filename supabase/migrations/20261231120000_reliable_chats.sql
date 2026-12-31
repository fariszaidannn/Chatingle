-- Fairer matching, chats that end when somebody disappears, a limit on the sending speed, and a live
-- channel that only the two students of a chat can join.

-- A second lock: students cannot reach this schema, and now the table is closed as well.
alter table private.waiting enable row level security;

-- When this search started. After 15 seconds it accepts more people (see find_chat).
alter table private.waiting add column since timestamptz not null default now();

-- The last time the app of each student said that it still shows the chat.
create table private.visits (
  chat_id uuid not null references public.chats (id) on delete cascade,
  student uuid not null references public.profiles (id) on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (chat_id, student)
);

create index visits_student_idx on private.visits (student);
alter table private.visits enable row level security;

-- The app calls this every 30 seconds during a chat. It ends the chat when one of the two students
-- has been away for 2 minutes, and returns whether the chat is still open.
create function public.still_here(chat uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
  me constant uuid := auth.uid();
begin
  update public.chats set ended_at = now()
  where id = chat and ended_at is null and me in (student_a, student_b)
    and exists (
      select from private.visits
      where visits.chat_id = chat and visits.seen_at < now() - interval '2 minutes'
    );

  update private.visits set seen_at = now() where visits.chat_id = chat and visits.student = me;

  return exists (
    select from public.chats
    where id = chat and ended_at is null and me in (student_a, student_b)
  );
end
$$;

-- The app calls this every few seconds while it is searching. It returns the id of a chat, or null
-- when nobody is free yet. A student who closed the app stops calling, and is skipped after 10
-- seconds.
--
-- For the first 15 seconds a student only meets somebody new from another university. After that,
-- their own university and the person they have just left are fine too, but only when nobody better
-- is waiting.
create or replace function public.find_chat() returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me constant uuid := auth.uid();
  my_university smallint;
  patient boolean; -- whether I have been searching for 15 seconds
  other uuid;
  chat uuid;
begin
  select university_id into my_university
  from public.profiles where id = me and rules_accepted_at is not null;
  if my_university is null then
    raise exception 'Only a student who accepted the rules can chat';
  end if;

  -- One search at a time. Otherwise two students could take the same third one.
  lock table private.waiting in exclusive mode;

  -- A chat that is still alive goes on, so reloading the page does not lose it.
  select id into chat
  from public.chats where ended_at is null and me in (student_a, student_b) limit 1;
  if public.still_here(chat) then return chat; end if;

  insert into private.waiting (student) values (me)
  on conflict (student) do update set
    seen_at = now(),
    -- Somebody who comes back much later starts a new search.
    since = case when waiting.seen_at > now() - interval '2 minutes' then waiting.since else now() end
  returning since <= now() - interval '15 seconds' into patient;

  select waiting.student into other
  from private.waiting
  join public.profiles on profiles.id = waiting.student
  cross join lateral (
    select
      profiles.university_id = my_university as same_university,
      exists (
        select from public.chats
        where me in (student_a, student_b) and waiting.student in (student_a, student_b)
          and ended_at > now() - interval '10 minutes'
      ) as just_met
  ) as pair
  where waiting.student <> me
    and waiting.seen_at > now() - interval '10 seconds'
    and (patient or not (pair.same_university or pair.just_met))
    -- Never again after one of the two has reported the other.
    and not exists (
      select from public.reports
      join public.chats on chats.id = reports.chat_id
      where me in (student_a, student_b) and waiting.student in (student_a, student_b)
    )
  order by pair.just_met, pair.same_university, random()
  limit 1;

  if other is null then return null; end if;

  delete from private.waiting where student in (me, other);
  insert into public.chats (student_a, student_b) values (other, me) returning id into chat;
  insert into private.visits (chat_id, student) values (chat, me), (chat, other);
  return chat;
end
$$;

-- Ends the open chat for both students, and stops the search. The search comes first here, as in
-- find_chat, so the two functions never wait for each other.
create or replace function public.leave_chat() returns void
language sql security definer set search_path = ''
as $$
  delete from private.waiting where student = auth.uid();

  update public.chats set ended_at = now()
  where ended_at is null and auth.uid() in (student_a, student_b);
$$;

-- The university of another student is only shown to somebody who has a chat with them.
create or replace function public.chat_profile(student uuid) returns table (name text, city text)
language sql stable security definer set search_path = ''
as $$
  select universities.name, universities.city
  from public.profiles
  join public.universities on universities.id = profiles.university_id
  where profiles.id = student
    and exists (
      select from public.chats
      where auth.uid() in (student_a, student_b) and student in (student_a, student_b)
    )
$$;

-- At most 30 messages in 20 seconds. Nobody types faster than that, but a program does.
create function private.limit_messages() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  -- The messages of one student are counted one after the other, even when they arrive together.
  perform pg_advisory_xact_lock(hashtext(new.sender::text));

  if (
    select count(*) from public.messages
    where chat_id = new.chat_id and sender = new.sender
      and created_at > now() - interval '20 seconds'
  ) >= 30 then
    raise exception 'Too many messages' using errcode = 'CH002'; -- the app looks for this code
  end if;

  return new;
end
$$;

create trigger limit_messages
  before insert on public.messages
  for each row execute function private.limit_messages();

-- The live channel of a chat is called "chat:<id>" and carries "çevrimiçi", "yazıyor…" and the read
-- ticks. Realtime asks these policies who may listen and who may send. "from public.chats" means
-- "my own chats" here, because of the policy on that table.
create policy "Students can listen to the channel of their own chat"
  on realtime.messages for select to authenticated
  using (
    extension in ('broadcast', 'presence')
    and (select realtime.topic()) in (select 'chat:' || id from public.chats)
  );

create policy "Students can send to the channel of their own chat"
  on realtime.messages for insert to authenticated
  with check (
    extension in ('broadcast', 'presence')
    and (select realtime.topic()) in (select 'chat:' || id from public.chats)
  );

revoke all on function public.still_here(uuid) from public, anon;
revoke all on function private.limit_messages() from public, anon, authenticated;
grant execute on function public.still_here(uuid) to authenticated;
