-- Keeps two promises of the privacy notice: old data is deleted every night, and students can delete
-- their own account.

create extension if not exists pg_cron with schema pg_catalog;

create function private.delete_old_data() returns void
language sql set search_path = ''
as $$
  -- The job runs once a day, so 29 days here means that no chat gets older than 30 days. The
  -- messages go with it.
  delete from public.chats where created_at < now() - interval '29 days';

  -- One year after the decision, or after the report when nobody has decided.
  delete from public.reports
  where coalesce(decided_at, created_at) < now() - interval '1 year'
    and (banned_until is null or banned_until < now());

  delete from private.report_views where opened_at < now() - interval '1 year';
  delete from private.waiting where seen_at < now() - interval '1 day';

  -- Addresses that never became a student: the code was not used, or the address does not belong to
  -- a university.
  delete from auth.users
  where greatest(created_at, confirmation_sent_at, last_sign_in_at) < now() - interval '1 day'
    and not exists (select from public.profiles where profiles.id = users.id);

  -- Supabase's notes about sign-ins with Google that have been started.
  delete from auth.flow_state where created_at < now() - interval '1 day';
$$;

-- 01:00 in UTC is 04:00 in Türkiye.
select cron.schedule('delete-old-data', '0 1 * * *', 'select private.delete_old_data()');

-- Removes the sign-in, and with it the profile, the chats and the messages. The copies inside reports
-- stay until the job above deletes them.
create function public.delete_account() returns void
language sql security definer set search_path = ''
as $$
  delete from auth.flow_state where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
$$;

revoke all on function private.delete_old_data() from public, anon, authenticated;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
