-- The universities a student can sign in with, and the email domains that belong to each one.
-- The rows come from turkish-university-email-domains.xlsx (see the next migration).

create table public.universities (
  id smallint primary key, -- "No" in the sheet
  name text not null unique, -- the same names as in src/data/universities.json
  city text not null,
  -- 'google' shows the Google button and the email code, 'code' shows only the email code.
  login text not null check (login in ('google', 'code')),
  email_ending text not null, -- what most student addresses end with, shown as an example
  email_provider text not null,
  -- How sure the sheet is about email_ending: 'check' means nobody has confirmed it yet.
  confidence text not null check (confidence in ('confirmed', 'likely', 'check'))
);

-- An address belongs to a university when it ends with one of these domains, or with a subdomain
-- of one. "uludag.edu.tr" therefore also accepts "ogr.uludag.edu.tr", so a wrong student prefix in
-- the sheet does not lock anybody out.
create table public.university_domains (
  domain text primary key check (domain ~ '^[a-z0-9-]+(\.[a-z0-9-]+)+$'),
  university_id smallint not null references public.universities (id) on delete cascade
);

create index university_domains_university_id_idx on public.university_domains (university_id);

-- Everybody may read both tables, because the sign-in screen needs them before anyone has signed
-- in. Nobody can change them through the app.
alter table public.universities enable row level security;
alter table public.university_domains enable row level security;

revoke all on public.universities, public.university_domains from anon, authenticated;
grant select on public.universities, public.university_domains to anon, authenticated;

create policy "Everybody can read universities"
  on public.universities for select to anon, authenticated using (true);

create policy "Everybody can read university domains"
  on public.university_domains for select to anon, authenticated using (true);
