-- Admin role for staff (spec 01, task 9.1). Touches only hc_staff.
--
-- Every existing staff row becomes 'front_desk'. Nobody is an admin until
-- someone sets it by hand in the SQL editor, for example:
--   update public.hc_staff set role = 'admin' where user_id = '<uuid>';
alter table public.hc_staff
  add column if not exists role text not null default 'front_desk'
  check (role in ('front_desk', 'admin'));

-- The app never writes to hc_staff (staff are added by an admin in the SQL
-- editor, which does not use these roles). Remove write access so a signed-in
-- staff user cannot give themselves the admin role. SELECT is unchanged, so
-- hc_staff_select_own still lets a user read their own row, including role.
revoke insert, update, delete on public.hc_staff from anon, authenticated;
