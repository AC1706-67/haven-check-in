# Design: Staff Auth and Security

## Overview

Add an auth gate around the whole app using Supabase Auth (email + password).
The gate checks `hc_staff` membership. An idle timer locks the kiosk. Security
headers go in `vercel.json`. A Node script does privacy and secret checks.

## Current backend state (checked Dec 5, 2026)

- RLS is ON for all 8 hc_ tables: hc_participants, hc_demographics,
  hc_visits, hc_sessions, hc_staff, hc_naloxone_orgs, hc_naloxone_inventory,
  hc_naloxone_pickups.
- Policies: SELECT / INSERT / UPDATE for `authenticated` where
  `EXISTS (select 1 from hc_staff s where s.user_id = auth.uid())`.
  `hc_staff` allows a user to select only their own row. No DELETE policies.
  No anon policies.
- `hc_staff` columns: user_id (uuid), added_at.

## Components

### `src/lib/auth.ts`
- `signIn(email, password)` -> calls `supabase.auth.signInWithPassword`, then
  `isStaff()`. Returns `{ ok: true } | { ok: false, reason: 'invalid' | 'not_staff' | 'locked_out' }`.
- `isStaff()` -> `select user_id from hc_staff where user_id = auth.uid()`
  (allowed by `hc_staff_select_own`).
- `signOut()`.
- Failed-attempt counter kept in memory only.

### `src/components/AuthGate.tsx`
- On mount: `supabase.auth.getSession()`; subscribes to
  `onAuthStateChange`.
- States: `loading` | `signed_out` | `not_staff` | `locked` | `ready`.
- Renders `StaffSignInScreen` unless state is `ready`.

### `src/hooks/useIdleLock.ts`
- Listens to pointerdown, keydown, touchstart.
- After 5 minutes idle calls `onLock()` which resets the check-in state
  (single reducer reset) and sets state to `locked`.

### `src/screens/StaffSignInScreen.tsx` (S0)
- Email, password, Sign In button. Generic error text. Spanish strings in
  `src/i18n`.

## Data model changes

Migration `..._hc_staff_recorded_by.sql`:
- Add `recorded_by uuid references auth.users(id) default auth.uid()` to
  hc_visits, hc_participants (as `enrolled_by`), hc_naloxone_pickups (the
  existing `recorded_by text` stays for history; new column
  `recorded_by_user uuid default auth.uid()`).
- Later (S12): `alter table hc_staff add column role text not null default 'front_desk' check (role in ('front_desk','admin'))`.

## vercel.json

```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "DENY" },
        { "key": "X-Content-Type-Options", "value": "nosniff" },
        { "key": "Referrer-Policy", "value": "no-referrer" },
        { "key": "Permissions-Policy", "value": "camera=(), microphone=(), geolocation=()" },
        { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains" },
        { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self' https://vitwypicporqpeefwsjs.supabase.co wss://vitwypicporqpeefwsjs.supabase.co; frame-ancestors 'none'; base-uri 'self'; form-action 'self'" }
      ]
    }
  ]
}
```
(Already added to the repo. The real file also allows fonts.googleapis.com
and fonts.gstatic.com because App.css and Dashboard.jsx load Google Fonts.
Self-hosting the fonts later removes that outside request. Inline styles are used in App.tsx today, which is
why style-src allows 'unsafe-inline'. Tighten after styles move to CSS.)

## Privacy check script

`scripts/check-privacy.mjs` (already added). It uses `git ls-files` so it only
checks tracked files. Fails the run with a list of findings.

## RLS tests

Use plain SQL run in the Supabase SQL editor or `supabase test db` later:
```sql
set role anon;
select count(*) from public.hc_participants; -- expect 0 rows visible
insert into public.hc_visits (visit_date) values (current_date); -- expect error
reset role;
```
Write one block per table in `supabase/tests/rls_hc_tables.sql`.

## Error handling

- Network down: show "Can't reach the server. Check the internet connection."
  Do not queue participant data offline in v1 (offline queue is a later
  decision because it would mean storing Part 2 data on the device).

## Testing

- Manual: sign in with the front-desk test account, confirm a check-in saves.
- Manual: sign in with an account not in hc_staff, confirm it is rejected.
- Manual: wait 5 minutes on Today's Visit, confirm lock and state cleared.
- Automated: `npm run check` in CI.
