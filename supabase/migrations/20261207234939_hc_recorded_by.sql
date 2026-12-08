-- Audit columns: record which signed-in staff user created each row.
-- Spec 01, task 5.1. Touches only hc_ tables.
--
-- The columns are added first with no default, then the default is set.
-- This keeps existing rows NULL (no backfill with whatever auth.uid()
-- returns while the migration runs). Only new inserts get auth.uid().
-- ON DELETE SET NULL keeps history if a staff auth account is removed.
-- A trigger (below) then makes the column tamper-proof: the client cannot
-- choose the value on insert or change it on update.
-- No RLS changes are needed: the existing authenticated/hc_staff policies
-- already cover these tables, and new columns are covered by them.

-- Visits
alter table public.hc_visits
  add column if not exists recorded_by uuid
  references auth.users (id) on delete set null;
alter table public.hc_visits
  alter column recorded_by set default auth.uid();

-- Participants (named enrolled_by: the staff user who enrolled the card)
alter table public.hc_participants
  add column if not exists enrolled_by uuid
  references auth.users (id) on delete set null;
alter table public.hc_participants
  alter column enrolled_by set default auth.uid();

-- Naloxone pickups. The existing text column recorded_by stays for history.
alter table public.hc_naloxone_pickups
  add column if not exists recorded_by_user uuid
  references auth.users (id) on delete set null;
alter table public.hc_naloxone_pickups
  alter column recorded_by_user set default auth.uid();

-- Trigger function. The audit column name is passed as trigger argument 0.
--   INSERT: column is set to auth.uid(), whatever the client sent.
--   UPDATE: column keeps its old value, whatever the client sent.
-- SECURITY INVOKER (not definer) with an empty search_path, so every name
-- is fully qualified. Writes made without a signed-in user (for example the
-- SQL editor) get NULL on insert, which is the honest value.
create or replace function public.hc_stamp_recorded_by()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  col text := TG_ARGV[0];
begin
  if col is null then
    raise exception 'hc_stamp_recorded_by: column name argument required';
  end if;

  if TG_OP = 'INSERT' then
    NEW := pg_catalog.jsonb_populate_record(
      NEW,
      pg_catalog.jsonb_build_object(col, auth.uid())
    );
  elsif TG_OP = 'UPDATE' then
    NEW := pg_catalog.jsonb_populate_record(
      NEW,
      pg_catalog.jsonb_build_object(col, pg_catalog.to_jsonb(OLD) -> col)
    );
  end if;

  return NEW;
end;
$$;

drop trigger if exists hc_visits_stamp_recorded_by on public.hc_visits;
create trigger hc_visits_stamp_recorded_by
  before insert or update on public.hc_visits
  for each row execute function public.hc_stamp_recorded_by('recorded_by');

drop trigger if exists hc_participants_stamp_enrolled_by on public.hc_participants;
create trigger hc_participants_stamp_enrolled_by
  before insert or update on public.hc_participants
  for each row execute function public.hc_stamp_recorded_by('enrolled_by');

drop trigger if exists hc_naloxone_pickups_stamp_recorded_by_user on public.hc_naloxone_pickups;
create trigger hc_naloxone_pickups_stamp_recorded_by_user
  before insert or update on public.hc_naloxone_pickups
  for each row execute function public.hc_stamp_recorded_by('recorded_by_user');

-- Trigger-only function: block direct calls from the website (API).
-- Triggers still fire; EXECUTE is checked when a trigger is created, not when it runs.
revoke execute on function public.hc_stamp_recorded_by() from public, anon, authenticated;
