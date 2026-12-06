# Design note

Haven Check-In is a front-desk card check-in app. It is deployed but not in
production use.

## Principles

1. Collect only what a funder deliverable or participant care requires.
2. No names, dates of birth, street addresses, phone numbers, email addresses
   or government ID numbers.
3. Front-desk answers are treated as 42 CFR Part 2 records. Reports and other
   apps receive aggregate counts only, with counts under 3 hidden.
4. Anonymous layers keep rounded times only (hour, week, month).
5. Consent is recorded per type, with the wording version and a timestamp.

## Where to look

- Feature specs: `.kiro/specs/`
- Database changes: `supabase/migrations/`
- Credential provider interface (card now, MANO later): `src/lib/credentials/`
