-- Reports with a reason and a copy of the chat, a moderator who decides about them, and pauses.

-- The students who may open the reports. Nobody can write here through the app: the owner of the
-- project adds a moderator in the SQL editor.
create table private.moderators (
  student uuid primary key references public.profiles (id) on delete cascade,
  added_at timestamptz not null default now()
);

alter table private.moderators enable row level security;

create function public.is_moderator() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select from private.moderators where student = auth.uid())
$$;

-- Recognises somebody who deletes their account and comes back with the same address. The address
-- itself cannot be read from it. The part after a "+" is left out: ali+1@... and ali@... are the same
-- mailbox, so one person could look like two.
create function private.fingerprint(student uuid) returns text
language sql stable security definer set search_path = ''
as $$
  select encode(sha256(convert_to(regexp_replace(lower(email), '\+[^@]*@', '@'), 'UTF8')), 'hex')
  from auth.users where id = student
$$;

-- The old table only knew which chat was reported, and lost its rows together with the chat. It is
-- made again below. This stops when it has a row, so nothing can be lost here.
do $$
begin
  if exists (select from public.reports) then
    raise exception 'public.reports is not empty';
  end if;
end
$$;

drop table public.reports;

create table public.reports (
  id bigint generated always as identity primary key,
  reason text not null check (reason in ('harassment', 'sexual', 'threat', 'spam', 'other')),
  note text not null check (char_length(note) <= 300),
  reporter_university text not null,
  reported_university text not null,
  created_at timestamptz not null default now(),

  decision text check (decision in ('none', 'warning', 'ban')), -- null until a moderator decides
  decided_at timestamptz,
  banned_until timestamptz,

  -- Students and moderators cannot select these columns (see the grants).
  chat_id uuid not null, -- the chat itself may be deleted before the report
  messages jsonb not null, -- a copy, read through open_report
  reporter text not null, -- both are fingerprints
  reported text not null,
  warning_read_at timestamptz,

  unique (chat_id, reporter),
  check (reason <> 'other' or trim(note) <> ''),
  check ((coalesce(decision, '') = 'ban') = (banned_until is not null))
);

create index reports_reported_idx on public.reports (reported);

alter table public.reports enable row level security;

revoke all on public.reports from anon, authenticated;
grant select (
  id, reason, note, reporter_university, reported_university, created_at, decision, decided_at,
  banned_until
) on public.reports to authenticated;
grant update (decision, banned_until), delete on public.reports to authenticated;

create policy "Moderators can read reports"
  on public.reports for select to authenticated
  using ((select public.is_moderator()));

create policy "Moderators can decide about reports"
  on public.reports for update to authenticated
  using ((select public.is_moderator())) with check ((select public.is_moderator()));

-- A ban lives in its report, so the report has to stay until the ban is over.
create policy "Moderators can delete closed reports"
  on public.reports for delete to authenticated
  using (
    (select public.is_moderator())
    and decision is not null
    and (banned_until is null or banned_until < now())
  );

create function private.stamp_decision() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.decided_at := now();
  new.warning_read_at := null; -- a new decision has to be read again
  return new;
end
$$;

create trigger stamp_decision
  before update of decision, banned_until on public.reports
  for each row execute function private.stamp_decision();

-- Each time a moderator opens a report. It stays when the report is deleted.
create table private.report_views (
  id bigint generated always as identity primary key,
  report_id bigint not null,
  moderator uuid not null,
  opened_at timestamptz not null default now()
);

alter table private.report_views enable row level security;

-- The only way to read the copied chat, so that no reading is left out of the list above. "others"
-- is the number of other reports about the same person.
create function public.open_report(report bigint) returns table (messages jsonb, others bigint)
language plpgsql security definer set search_path = ''
as $$
begin
  if not public.is_moderator() then
    raise exception 'Only a moderator can open a report' using errcode = '42501';
  end if;

  insert into private.report_views (report_id, moderator)
  select reports.id, auth.uid() from public.reports where reports.id = report;

  return query
    select this.messages, (
      select count(*) from public.reports as other
      where other.reported = this.reported and other.id <> this.id
    )
    from public.reports as this where this.id = report;
end
$$;

-- Two students who never meet again, because one of them reported the other.
create table private.kept_apart (
  reporter uuid not null references public.profiles (id) on delete cascade,
  reported uuid not null references public.profiles (id) on delete cascade,
  primary key (reporter, reported)
);

create index kept_apart_reported_idx on private.kept_apart (reported);
alter table private.kept_apart enable row level security;

-- Saves a report with a copy of the messages, and ends the chat. The other student only sees that
-- the chat has ended.
create function public.report_chat(chat uuid, reason text, note text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
  me constant uuid := auth.uid();
  partner uuid;
begin
  select case when student_a = me then student_b else student_a end into partner
  from public.chats where id = chat and me in (student_a, student_b);
  if partner is null then
    raise exception 'Only the two students of a chat can report it' using errcode = '42501';
  end if;

  insert into public.reports (
    reason, note, chat_id, messages, reporter, reported, reporter_university, reported_university
  )
  select
    report_chat.reason, trim(report_chat.note), chat,
    (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', messages.id,
        'from', case when messages.sender = me then 'reporter' else 'reported' end,
        'text', messages.text,
        'at', messages.created_at
      ) order by messages.id), '[]')
      from public.messages where messages.chat_id = chat
    ),
    private.fingerprint(me), private.fingerprint(partner),
    (select name from public.chat_profile(me)), (select name from public.chat_profile(partner))
  on conflict do nothing; -- the button was pressed twice

  insert into private.kept_apart (reporter, reported) values (me, partner) on conflict do nothing;
  update public.chats set ended_at = now() where id = chat and ended_at is null;
end
$$;

-- Why somebody may not chat right now. "kind" is null when there is no reason.
--   ban      a moderator decided it, until "ends_at"
--   review   two students reported this person within 7 days, and nobody has decided yet
--   warning  a moderator wrote a warning that has not been read yet
create function private.pause_of(student uuid, out kind text, out ends_at timestamptz)
language plpgsql stable security definer set search_path = ''
as $$
declare
  person constant text := private.fingerprint(student);
begin
  select max(banned_until) into ends_at
  from public.reports where reported = person and banned_until > now();

  if ends_at is not null then
    kind := 'ban';
  elsif exists (
    select from public.reports as one
    join public.reports as two on two.reported = person and two.reporter <> one.reporter
      and two.created_at between one.created_at and one.created_at + interval '7 days'
    where one.reported = person and one.decision is null and two.decision is null
  ) then
    kind := 'review';
  elsif exists (
    select from public.reports
    where reported = person and decision = 'warning' and warning_read_at is null
  ) then
    kind := 'warning';
  end if;
end
$$;

create function public.accept_warning() returns void
language sql security definer set search_path = ''
as $$
  update public.reports set warning_read_at = now()
  where reported = private.fingerprint(auth.uid()) and decision = 'warning'
    and warning_read_at is null
$$;

-- The same function as in the last migration, and two things are new: somebody who is paused cannot
-- search or be found, and "never again" comes from private.kept_apart.
create or replace function public.find_chat() returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
  me constant uuid := auth.uid();
  my_university smallint;
  pause record;
  patient boolean; -- whether I have been searching for 15 seconds
  other uuid;
  chat uuid;
begin
  select university_id into my_university
  from public.profiles where id = me and rules_accepted_at is not null;
  if my_university is null then
    raise exception 'Only a student who accepted the rules can chat';
  end if;

  select * into pause from private.pause_of(me);
  if pause.kind is not null then
    -- The app looks for this code, and reads the two values.
    raise exception '%', pause.kind
      using errcode = 'CH001', detail = coalesce(to_json(pause.ends_at) #>> '{}', '');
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
    and not exists (
      select from private.kept_apart
      where (reporter, reported) in ((me, waiting.student), (waiting.student, me))
    )
    and (select kind from private.pause_of(waiting.student)) is null
  order by pair.just_met, pair.same_university, random()
  limit 1;

  if other is null then return null; end if;

  delete from private.waiting where student in (me, other);
  insert into public.chats (student_a, student_b) values (other, me) returning id into chat;
  insert into private.visits (chat_id, student) values (chat, me), (chat, other);
  return chat;
end
$$;

revoke all on function private.fingerprint(uuid) from public, anon, authenticated;
revoke all on function private.pause_of(uuid) from public, anon, authenticated;
revoke all on function private.stamp_decision() from public, anon, authenticated;
revoke all on function public.is_moderator() from public, anon;
revoke all on function public.open_report(bigint) from public, anon;
revoke all on function public.report_chat(uuid, text, text) from public, anon;
revoke all on function public.accept_warning() from public, anon;
grant execute on function public.is_moderator() to authenticated;
grant execute on function public.open_report(bigint) to authenticated;
grant execute on function public.report_chat(uuid, text, text) to authenticated;
grant execute on function public.accept_warning() to authenticated;
