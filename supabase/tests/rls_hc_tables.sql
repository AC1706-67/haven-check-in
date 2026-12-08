-- RLS tests for all 8 hc_ tables (spec 01, task 8.1, requirements 8.1 and 8.2).
--
-- How to run: paste into the Supabase SQL editor (or psql) and run it.
-- It changes no data: everything runs inside BEGIN ... ROLLBACK.
-- Result: a NOTICE "RLS tests passed" or an exception listing every failure.
--
-- What it checks
--   Static (catalog):
--     - RLS is on for each table.
--     - No policy applies to DELETE (or ALL) on any table.
--     - No policy is granted to anon or public.
--   Behavior, as role anon and as a signed-in user who is NOT in hc_staff:
--     - select returns no rows (or is refused).
--     - insert is refused with an insufficient_privilege error (42501).
--     - update changes 0 rows (or is refused).
--     - delete removes 0 rows (or is refused).
--
-- Limits
--   - The select check only proves something when the table has rows. On an
--     empty table it passes trivially. The static checks cover that gap.
--   - It does not test that a real staff user CAN read and write. Do that by
--     hand (see design.md, Testing).
--   - It does not test the hc_stamp_recorded_by() trigger. Test that by hand
--     as a staff user: insert with a forged audit column, then update it.

begin;

do $$
declare
  tables text[] := array[
    'hc_participants', 'hc_demographics', 'hc_visits', 'hc_sessions',
    'hc_staff', 'hc_naloxone_orgs', 'hc_naloxone_inventory',
    'hc_naloxone_pickups'
  ];
  tbl text;
  col text;
  cols jsonb := '{}'::jsonb;
  who text;
  n bigint;
  failures text := '';
  fake_uid text := pg_catalog.gen_random_uuid()::text;
begin
  -- Static checks, and pick one column per table for the update test.
  foreach tbl in array tables loop
    if to_regclass('public.' || tbl) is null then
      failures := failures || format(E'\n%s: table not found', tbl);
      continue;
    end if;

    if not (select c.relrowsecurity from pg_class c
            where c.oid = to_regclass('public.' || tbl)) then
      failures := failures || format(E'\n%s: RLS is not enabled', tbl);
    end if;

    if exists (select 1 from pg_policies p
               where p.schemaname = 'public' and p.tablename = tbl
                 and p.cmd in ('DELETE', 'ALL')) then
      failures := failures || format(E'\n%s: has a DELETE or ALL policy', tbl);
    end if;

    if exists (select 1 from pg_policies p
               where p.schemaname = 'public' and p.tablename = tbl
                 and (p.roles @> array['anon']::name[]
                      or p.roles @> array['public']::name[])) then
      failures := failures || format(E'\n%s: has a policy for anon or public', tbl);
    end if;

    select c.column_name into col
    from information_schema.columns c
    where c.table_schema = 'public' and c.table_name = tbl
    order by c.ordinal_position
    limit 1;
    cols := cols || jsonb_build_object(tbl, col);
  end loop;

  -- Behavior checks.
  foreach who in array array['anon', 'nonstaff'] loop
    if who = 'anon' then
      execute 'set local role anon';
    else
      execute 'set local role authenticated';
      -- A signed-in user id that is not in hc_staff.
      perform set_config(
        'request.jwt.claims',
        format('{"sub":"%s","role":"authenticated"}', fake_uid),
        true
      );
    end if;

    foreach tbl in array tables loop
      if to_regclass('public.' || tbl) is null then
        continue;
      end if;
      col := cols ->> tbl;

      -- select
      begin
        execute format('select count(*) from public.%I', tbl) into n;
        if n > 0 then
          failures := failures || format(E'\n%s as %s: select returned %s rows', tbl, who, n);
        end if;
      exception when insufficient_privilege then
        null;
      end;

      -- insert
      begin
        execute format('insert into public.%I default values', tbl);
        failures := failures || format(E'\n%s as %s: insert was allowed', tbl, who);
      exception
        when insufficient_privilege then
          null;
        when others then
          failures := failures || format(E'\n%s as %s: insert failed with SQLSTATE %s, expected 42501', tbl, who, sqlstate);
      end;

      -- update
      begin
        execute format('update public.%I set %I = %I', tbl, col, col);
        get diagnostics n = row_count;
        if n > 0 then
          failures := failures || format(E'\n%s as %s: update changed %s rows', tbl, who, n);
        end if;
      exception when insufficient_privilege then
        null;
      end;

      -- delete
      begin
        execute format('delete from public.%I', tbl);
        get diagnostics n = row_count;
        if n > 0 then
          failures := failures || format(E'\n%s as %s: delete removed %s rows', tbl, who, n);
        end if;
      exception when insufficient_privilege then
        null;
      end;
    end loop;

    execute 'reset role';
  end loop;

  if failures <> '' then
    raise exception E'RLS tests FAILED:%', failures;
  end if;
  raise notice 'RLS tests passed for % tables', array_length(tables, 1);
end;
$$;

rollback;
