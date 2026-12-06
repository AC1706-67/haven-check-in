# Requirements: Staff Auth and Security (do this spec first)

## Introduction

As of Dec 2026 every hc_ table in Supabase only allows signed-in users who are
listed in `hc_staff`. The front end has no sign-in, so the deployed app can no
longer read or save anything. This spec adds staff sign-in, kiosk auto-lock,
security headers, repo clean-up and automated checks. It covers screens S0
(Staff Sign-In) and S12 (Admin Settings, later).

## Glossary

- Staff user: a Supabase Auth user whose id is in `hc_staff`.
- Kiosk: the front-desk computer or tablet running the app.
- Lock: the app hides all participant data and requires sign-in or PIN.

## Requirements

### Requirement 1: Staff sign-in (S0)

**User story:** As front-desk staff, I want to sign in once at the start of my
shift, so that the app can save check-ins.

Acceptance criteria:
1. WHEN the app loads and there is no Supabase session THE SYSTEM SHALL show
   the Staff Sign-In screen and no other screen.
2. WHEN staff submit a valid email and password THE SYSTEM SHALL sign in with
   Supabase Auth and check that the user id exists in `hc_staff`.
3. IF the user is signed in but not in `hc_staff` THEN THE SYSTEM SHALL sign
   them out and show "This account is not set up for the front desk."
4. IF sign-in fails THEN THE SYSTEM SHALL show a generic error that does not
   say whether the email or the password was wrong.
5. WHEN 5 sign-in attempts fail within 5 minutes THE SYSTEM SHALL disable the
   sign-in button for 60 seconds.
6. THE SYSTEM SHALL keep the Supabase session in Supabase's default storage
   only and SHALL NOT store any participant data in browser storage.

### Requirement 2: Kiosk auto-lock

**User story:** As staff, I want the kiosk to lock when I step away, so that
nobody walking by can see participant answers.

Acceptance criteria:
1. WHEN there is no touch, click or key press for 5 minutes THE SYSTEM SHALL
   clear all in-memory participant state and show the lock screen.
2. WHEN the app locks in the middle of a check-in THE SYSTEM SHALL discard the
   unsaved check-in (nothing partial is saved).
3. THE SYSTEM SHALL let staff unlock with their password (v1). A 4-6 digit PIN
   unlock is an open decision for v2.

### Requirement 3: Sign out

1. WHEN staff tap Sign Out THE SYSTEM SHALL end the Supabase session, clear
   all state and show Staff Sign-In.
2. THE SYSTEM SHALL show Sign Out on the home screen and the dashboard.

### Requirement 4: Who did what (audit)

1. WHEN a visit, enrollment, consent or Naloxone pickup is saved THE SYSTEM
   SHALL record the staff user id (`recorded_by`) from the session, not from
   a typed name.
2. THE SYSTEM SHALL NOT show other staff members' activity to front-desk
   staff.

### Requirement 5: Security headers

1. THE SYSTEM SHALL serve these headers on every page via `vercel.json`:
   Content-Security-Policy (self + the Supabase project URL only),
   X-Frame-Options DENY, X-Content-Type-Options nosniff,
   Referrer-Policy no-referrer, Permissions-Policy that blocks camera,
   microphone and geolocation (camera may be allowed later for card scanning
   on purpose), Strict-Transport-Security.

### Requirement 6: Repo clean-up (public repo)

1. THE SYSTEM SHALL NOT contain any file whose name starts with `.env` in git.
   (A file named `.env.local` followed by the anon key is in the repo today.)
2. THE SYSTEM SHALL ignore all `.env*` files in `.gitignore` except
   `.env.example`.
3. THE README and docs SHALL NOT contain the organization name, street
   address, leadership names, "CONFIDENTIAL" internal documents, or claims
   that the app serves a population. Internal PRD moves out of the public repo.
4. THE README SHALL say the app is deployed but not in production use.

### Requirement 7: Automated checks

1. THE SYSTEM SHALL provide `npm run check:privacy`, which fails when it finds:
   banned terms from the privacy steering doc in `src/` or docs, any `.env*`
   file tracked by git, a JWT or service-role key pattern in tracked files,
   `console.log` calls in `src/services/`, or `localStorage`/`sessionStorage`
   use in `src/`.
2. THE SYSTEM SHALL provide `npm run check` = lint + check:privacy + build.
3. THE SYSTEM SHALL run `npm run check` and `npm audit --audit-level=high`
   in GitHub Actions on every push and pull request.

### Requirement 8: RLS tests

1. THE SYSTEM SHALL include SQL tests in `supabase/tests/` showing that the
   `anon` role cannot select, insert, update or delete in any hc_ table, and
   that an authenticated user not in `hc_staff` cannot either.
2. THE SYSTEM SHALL NOT allow DELETE on hc_ tables from the app at all
   (records are deactivated, not deleted). There are no DELETE policies today;
   keep it that way.

### Requirement 9 (later): Admin Settings (S12)

1. WHERE the staff user has the admin role THE SYSTEM SHALL let them add or
   deactivate front-desk staff accounts and manage Naloxone partner orgs.
2. Adding the admin role needs a `role` column on `hc_staff` (migration).
