---
inclusion: always
---

# Product: Haven Check-In

## What it is

Haven Check-In is the front-desk card check-in app for a peer recovery
drop-in center (ODC). Staff run it at the front desk. Participants carry a
card. The app records visits and services so the center gets accurate visit
counts and unduplicated (unique person) counts without collecting names.

It also runs the Naloxone Hub pickup flow, where partner organization reps
record Naloxone they pick up for distribution.

## Who owns what

- Haven Check-In is built for the drop-in center (the employer). Its data lives
  in the shared Supabase project (hc_ tables).
- MANO is a SEPARATE product (Anonymous Haven). It is an anonymous
  zero-knowledge check-in credential on the Midnight blockchain, in its own
  repo (midnight-id / mano-midnight). Haven Check-In will be able to plug MANO
  in later (Phase 2). Do not copy MANO code into this repo.
- Never call this app "MANO Check-In". The app name is "Haven Check-In".
  The hc_ table names stay as they are.

## Status (accuracy rule - never overstate)

- Deployed to haven-check-in.vercel.app.
- NOT in production use. No pilot. No participants. No real data.
- About 15,000 contacts per year is the DESIGNED population, never the
  current one. Never write that the app "serves" anyone yet.

## Users

1. Front-desk staff (primary operator). Signs in with a staff account.
2. Participants. Hand over or tap a card. They do not use the app themselves
   in v1 (a lobby tablet is a Phase 2 idea, not approved).
3. Naloxone partner org reps. Use an NX- card at the front desk.
4. Leadership. See aggregate numbers only, never individual records.

## Core principles

1. Data minimization: if a field is not needed for a funder deliverable or
   for the participant's care, do not collect it.
2. No names, no dates of birth, no government ID, no street address, no phone,
   no email for participants.
3. Ask once: answers from enrollment carry forward so staff do not re-ask
   every visit.
4. Same questions, separate records: the overdose questions use the same
   wording and pick lists (English and Spanish) as the other apps, but each
   app keeps its own records.
5. Front-desk answers are 42 CFR Part 2 records. They can feed aggregate
   totals but never go raw to any public app.
6. Fast: a returning participant check-in should take under 90 seconds.

## Screens (see .kiro/specs for details)

| ID | Screen | Spec |
|----|--------|------|
| S0 | Staff Sign-In | 01-staff-auth-and-security |
| S1 | Card Scan (home) | 02-front-desk-check-in |
| S2 | Consent | 02-front-desk-check-in |
| S3 | Enrollment Questions | 02-front-desk-check-in |
| S4 | Today's Visit | 02-front-desk-check-in |
| S5 | Overdose Report | 02-front-desk-check-in |
| S6 | Check-In Complete | 02-front-desk-check-in |
| S7 | Naloxone Pickup | 03-naloxone-hub |
| S8 | Naloxone Pickup Complete | 03-naloxone-hub |
| S9 | Staff Dashboard | 04-dashboard-and-reports |
| S10 | Card Management | 02-front-desk-check-in |
| S11 | Reports (aggregate export) | 04-dashboard-and-reports (later) |
| S12 | Admin Settings | 01-staff-auth-and-security (later) |

S0 to S10 are needed before a pilot. S11 and S12 can come after.
