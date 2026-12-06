# Haven Check-In

Front-desk card check-in app for a peer recovery drop-in center. Staff record
visits and services so the center gets accurate visit counts and unduplicated
(unique person) counts without collecting names.

## Status

- Deployed to https://haven-check-in.vercel.app.
- Not in production use. There is no pilot, and there are no participants or
  real data.
- The design target is roughly 15,000 contacts per year. That is a planning
  figure, not a current number.

## What it does

- Participants carry a card. Staff scan it at the front desk to record a visit.
- Enrollment answers carry forward, so staff ask once.
- A Naloxone Hub flow lets partner organization reps record Naloxone pickups.
- Leadership sees aggregate counts only. Counts under 3 are shown as "<3".

## Privacy approach

The app is designed around 42 CFR Part 2 and HIPAA de-identification
principles. It does not collect names, dates of birth, street addresses, phone
numbers, email addresses, or government ID numbers. Age is a range and
location is a ZIP code.

## Tech stack

- React 19, TypeScript, Vite (kiosk-style PWA)
- Supabase for auth and data (tables use the `hc_` prefix)
- Vercel hosting

## Development

Requires Node 24. Copy `.env.example` to `.env.local` and set
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never commit `.env*` files.

    npm install
    npm run dev          # local dev server
    npm run check        # lint + privacy scan + build (run before every push)

## Related work

MANO is a separate, anonymous zero-knowledge check-in credential that lives in
its own repository. Haven Check-In may support it as a credential option in a
future phase. No MANO code is in this repo.

Specs are in `.kiro/specs/`.
