-- Matching two students, their messages and their reports.

create table public.chats (
  id uuid primary key default gen_random_uuid(),
  student_a uuid not null references public.profiles (id) on delete cascade,
  student_b uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  ended_at timestamptz, -- null while the chat is open
  check (student_a <> student_b)
);

create index chats_student_a_idx on public.chats (student_a);
create index chats_student_b_idx on public.chats (student_b);

create table public.messages (
  id bigint generated always as identity primary key,
  chat_id uuid not null references public.chats (id) on delete cascade,
  sender uuid not null default auth.uid(),
  text text not null check (char_length(trim(text)) between 1 and 500),
  reply_to bigint,
  created_at timestamptz not null default now(),
  unique (chat_id, id),
  -- Both columns together, so a message can only answer another one from the same chat.
  foreign key (chat_id, reply_to) references public.messages (chat_id, id)
);

-- The administrator reads these in the Supabase dashboard. Students can only add one.
create table public.reports (
  id bigint generated always as identity primary key,
  chat_id uuid not null references public.chats (id) on delete cascade,
  reporter uuid not null default auth.uid(),
  created_at timestamptz not null default now(),
  unique (chat_id, reporter)
);

alter table public.chats enable row level security;
alter table public.messages enable row level security;
alter table public.reports enable row level security;

-- Chats are only written by the functions below. Nobody can change or delete a message.
revoke all on public.chats, public.messages, public.reports from anon, authenticated;
grant select on public.chats, public.messages to authenticated;
grant insert (chat_id, text, reply_to) on public.messages to authenticated;
grant insert (chat_id) on public.reports to authenticated;

create policy "Students can read their own chats"
  on public.chats for select to authenticated
  using ((select auth.uid()) in (student_a, student_b));

-- The policy above also applies inside these ones, so "from public.chats" means "my own chats".
create policy "Students can read the messages of their own chats"
  on public.messages for select to authenticated
  using (chat_id in (select id from public.chats));

create policy "Students can write in their own open chats"
  on public.messages for insert to authenticated
  with check (
    sender = (select auth.uid())
    and chat_id in (select id from public.chats where ended_at is null)
  );

create policy "Students can report their own chats"
  on public.reports for insert to authenticated
  with check (reporter = (select auth.uid()) and chat_id in (select id from public.chats));

-- The students who are looking for someone right now.
create table private.waiting (
  student uuid primary key references public.profiles (id) on delete cascade,
  seen_at timestamptz not null default now() -- the last time their app asked for a chat
);

-- The app calls this every few seconds while it is searching. It returns the id of a chat, or null
-- when nobody is free yet. A student who closed the app stops calling, and is skipped after 10
-- seconds. Calling it during an open chat returns that chat, so reloading the page does not lose it.
create function public.find_chat() returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me constant uuid := auth.uid();
  my_university smallint;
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

  select id into chat
  from public.chats where ended_at is null and me in (student_a, student_b) limit 1;
  if chat is not null then return chat; end if;

  select waiting.student into other
  from private.waiting
  join public.profiles on profiles.id = waiting.student
  where profiles.university_id <> my_university and waiting.seen_at > now() - interval '10 seconds'
  order by random()
  limit 1;

  if other is null then
    insert into private.waiting (student) values (me)
    on conflict (student) do update set seen_at = now();
    return null;
  end if;

  delete from private.waiting where student in (me, other);
  insert into public.chats (student_a, student_b) values (other, me) returning id into chat;
  return chat;
end
$$;

-- Ends the open chat for both students, and stops the search.
create function public.leave_chat() returns void
language sql security definer set search_path = ''
as $$
  update public.chats set ended_at = now()
  where ended_at is null and auth.uid() in (student_a, student_b);

  delete from private.waiting where student = auth.uid();
$$;

revoke all on function public.find_chat() from public, anon;
revoke all on function public.leave_chat() from public, anon;
grant execute on function public.find_chat() to authenticated;
grant execute on function public.leave_chat() to authenticated;

-- Sends new messages, and the end of a chat, to the apps of both students. The policies above
-- decide who receives them.
alter publication supabase_realtime add table public.chats, public.messages;
