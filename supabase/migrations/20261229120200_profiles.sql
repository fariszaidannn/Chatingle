-- One profile for each verified student. The database writes the university itself, from the email
-- address that Google or the code has proved, so nobody can choose a university that is not theirs.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  university_id smallint not null references public.universities (id),
  rules_accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create index profiles_university_id_idx on public.profiles (university_id);

alter table public.profiles enable row level security;

-- Students read their own profile, and the only thing they can change is accepting the rules.
revoke all on public.profiles from anon, authenticated;
grant select, update (rules_accepted_at) on public.profiles to authenticated;

create policy "Students can read their own profile"
  on public.profiles for select to authenticated using ((select auth.uid()) = id);

create policy "Students can accept the rules"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- Functions in this schema cannot be called through the API.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- The university an address belongs to, or null.
create function private.university_of(email text) returns smallint
language sql stable set search_path = ''
as $$
  select known.university_id
  from public.university_domains as known,
    -- -1 takes the part after the last @, because the part before it may contain another one.
    lower(split_part(email, '@', -1)) as address(domain)
  where address.domain = known.domain
    or right(address.domain, length(known.domain) + 1) = '.' || known.domain
  order by length(known.domain) desc
  limit 1
$$;

-- Runs when somebody signs in for the first time, confirms their address or changes it.
create function private.sync_profile() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  verified_university smallint;
begin
  if new.email_confirmed_at is not null then
    verified_university := private.university_of(new.email);
  end if;

  if verified_university is null then
    delete from public.profiles where id = new.id;
  else
    insert into public.profiles (id, university_id)
    values (new.id, verified_university)
    on conflict (id) do update set university_id = excluded.university_id;
  end if;

  return new;
end
$$;

revoke all on function private.university_of(text) from public, anon, authenticated;
revoke all on function private.sync_profile() from public, anon, authenticated;

create trigger sync_profile
  after insert or update of email, email_confirmed_at on auth.users
  for each row execute function private.sync_profile();

-- What the other person in a chat may see: the university and its city, never the email address.
create function public.chat_profile(student uuid) returns table (name text, city text)
language sql stable security definer set search_path = ''
as $$
  select universities.name, universities.city
  from public.profiles
  join public.universities on universities.id = profiles.university_id
  where profiles.id = student
$$;

revoke all on function public.chat_profile(uuid) from public, anon;
grant execute on function public.chat_profile(uuid) to authenticated;
