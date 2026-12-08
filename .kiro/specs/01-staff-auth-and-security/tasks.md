# Tasks: Staff Auth and Security

- [x] 1. Clean the public repo
  - [x] 1.1 Remove the tracked file whose name starts with `.env.local` from git
    (`git rm --cached` it) and delete it locally
    - _Requirements: 6.1_
  - [x] 1.2 Change `.gitignore` so `.env*` is ignored and `!.env.example` is kept;
    add `.env.example` with empty `VITE_SUPABASE_URL=` and `VITE_SUPABASE_ANON_KEY=`
    - _Requirements: 6.2_
  - [x] 1.3 Rewrite README.md: app name Haven Check-In, deployed but not in
    production use, no org name / address / population claims, link to MANO
    as a separate future integration
    - _Requirements: 6.3, 6.4_
  - [x] 1.4 Move `docs/MANO-Haven-CheckIn-PRD.md` out of the repo (keep a copy in
    the private Claude project), replace with a short public design note
    - _Requirements: 6.3_

- [x] 2. Auth service
  - [x] 2.1 Create `src/lib/auth.ts` with signIn, isStaff, signOut and the
    in-memory failed-attempt counter
    - _Requirements: 1.2, 1.3, 1.4, 1.5_

- [x] 3. Auth gate and sign-in screen
  - [x] 3.1 Build `src/screens/StaffSignInScreen.tsx` (replace the placeholder)
    - _Requirements: 1.1, 1.4_
  - [x] 3.2 Create `src/components/AuthGate.tsx` and wrap `<App />` in `main.tsx`
    - _Requirements: 1.1, 1.3_
  - [x] 3.3 Add Sign Out button on home and dashboard
    - _Requirements: 3.1, 3.2_

- [x] 4. Kiosk auto-lock
  - [x] 4.1 Create `src/hooks/useIdleLock.ts` (5 minute timer)
    - _Requirements: 2.1_
  - [x] 4.2 Move all check-in state in App.tsx into one reducer with a `reset`
    action; call reset on lock, sign out, finish and cancel
    - _Requirements: 2.1, 2.2, 3.1_

- [x] 5. Audit columns
  - [x] 5.1 Write migration `supabase/migrations/<timestamp>_hc_recorded_by.sql`
    adding recorded_by / enrolled_by / recorded_by_user uuid columns with
    `default auth.uid()`
    - _Requirements: 4.1_
  - [x] 5.2 Show the migration to Andres before it is applied to Supabase
    (shared backend)
    - _Requirements: 4.1_

- [x] 6. Security headers
  - [x] 6.1 Add `vercel.json` with the headers in design.md (done Dec 5, 2026)
    - _Requirements: 5.1_
  - [ ] 6.2 After deploy, check headers at securityheaders.com
    - _Requirements: 5.1_

- [ ] 7. Automated checks
  - [x] 7.1 Add `scripts/check-privacy.mjs` and npm scripts `check:privacy`
    and `check` (done Dec 5, 2026)
    - _Requirements: 7.1, 7.2_
  - [x] 7.2 Fix every finding the privacy check reports (it fails today on
    purpose: the .env file, "Narcan" strings, README wording and non-ASCII
    characters in older files). Also fix the 12 existing `npm run lint`
    errors in App.tsx (most go away when screens move out of App.tsx).
    - _Requirements: 7.1_
  - [x] 7.3 Add `.github/workflows/check.yml` running `npm ci`, `npm run check`,
    `npm audit --audit-level=high`
    - _Requirements: 7.3_

- [x] 8. RLS tests
  - [x] 8.1 Write `supabase/tests/rls_hc_tables.sql` covering all 8 hc_ tables
    for anon and for an authenticated non-staff user
    - _Requirements: 8.1, 8.2_

- [ ] 9. (Later) Admin Settings S12
  - [x] 9.1 Migration adding `role` to hc_staff
    - _Requirements: 9.2_
  - [x] 9.2 Build `src/screens/AdminSettingsScreen.tsx` (partner orgs only; not wired into App.tsx yet; staff accounts are added in the Supabase dashboard)
    - _Requirements: 9.1_
