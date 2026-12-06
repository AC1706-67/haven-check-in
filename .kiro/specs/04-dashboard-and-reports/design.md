# Design: Dashboard and Reports

## Functions (migration `..._hc_dashboard_counts.sql`)

```sql
create function public.hc_dashboard_counts(p_from date, p_to date)
returns table (metric text, value bigint)
language sql security invoker set search_path = '' as $$
  select 'visits', count(*) from public.hc_visits where visit_date between p_from and p_to
  union all
  select 'unduplicated', count(distinct participant_id) from public.hc_visits where visit_date between p_from and p_to
  -- services, new enrollments, naloxone given, naloxone org pickups ...
$$;
```
Security invoker keeps RLS in force. Suppression ("<3") is applied in the UI
helper `formatCount(n, { suppress: true })` AND in export functions.

`hc_weekly_overdose_zip_totals()` returns (week_start, zip, count) with rows
where count < 3 removed, for sharing.

## Screen

`DashboardScreen.tsx`: three period tabs, stat tiles, one bar chart of
services. Keep recharts (already a dependency) or plain CSS bars to keep the
bundle small.

## Testing

Seed a test database with fake visits only. Check unduplicated vs total and
that a count of 2 shows "<3".
