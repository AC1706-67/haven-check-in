# Design: Front-Desk Check-In

## Overview

Split the 870-line App.tsx into screens in `src/screens/`, driven by one
check-in reducer. All writes go through one Postgres function so a check-in
saves all-or-nothing. Identity lookup goes through a credential provider
interface so MANO can replace the card lookup later (see spec 05).

## Screen flow

```
S0 Staff Sign-In
   |
S1 Card Scan --NX- card--> S7 Naloxone Pickup --> S8 Complete --> S1
   |  \
   |   +--"New participant"--> S2 Consent --> S3 Enrollment --(card issued)--+
   |                                                                          |
   +--HC- card found----------------------------------------------------------+
                                                                              v
                                  S4 Today's Visit --overdose yes--> S5 Overdose Report
                                         |                                  |
                                         +--------------> S6 Complete <-----+
                                                              |
                                                              v
                                                             S1
S1 header links: S9 Dashboard, S10 Card Management, Sign Out
```

## State

`src/state/checkInReducer.ts`
```ts
type CheckInState = {
  screen: ScreenId
  lang: 'en' | 'es'
  subject: { participantId: string; cardNumber: string } | null
  consents: { part2: boolean; demographics: boolean; tepap: boolean }
  enrollment: EnrollmentAnswers
  carried: CarriedAnswers        // from hc_demographics
  visit: VisitAnswers            // services today
  overdose: OverdoseAnswers | null
  existingVisitId: string | null // when already checked in today
  error: string | null
}
// actions: GO, SET_LANG, SET_SUBJECT, SET_CONSENT, SET_FIELD, RESET
```
RESET returns the initial state. Called on finish, cancel, lock, sign out.

## Services

- `src/services/participants.ts` - keep, but replace `generateCardNumber`
  with the database default (below). Lookups call the credential provider.
- `src/services/consents.ts` - new: `saveConsents(participantId, consents, version)`.
- `src/services/checkIn.ts` - new: `submitCheckIn(payload)` calls RPC
  `hc_submit_check_in`.

## Database changes (migrations - show Andres before applying)

1. `..._hc_card_numbers.sql`
   - function `public.hc_new_card_number()` returns `'HC-' || 8 random chars`
     from `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, loops until unique.
   - `alter table hc_participants alter column card_number set default public.hc_new_card_number();`
   - unique index on card_number (if not already).
   - add `card_status text not null default 'active' check (card_status in ('active','lost','replaced','deactivated'))`
     and `replaced_by uuid references hc_participants(id)`. [See note: a
     cleaner option is a separate `hc_cards` table so one participant can
     have many cards. Recommended. Decide before building S10.]

2. `..._hc_consents.sql`
   ```sql
   create table public.hc_consents (
     id uuid primary key default gen_random_uuid(),
     participant_id uuid not null references public.hc_participants(id),
     consent_type text not null check (consent_type in ('part2_notice','demographics','tepap')),
     granted boolean not null,
     wording_version text not null,
     recorded_at timestamptz not null default now(),
     recorded_by uuid default auth.uid()
   );
   alter table public.hc_consents enable row level security;
   -- select/insert policies for authenticated + hc_staff, same pattern as other hc_ tables
   ```

3. `..._hc_demographics_v2.sql`
   - add `zip_code text check (zip_code ~ '^[0-9]{5}$' or zip_code is null)`,
     `insurance_status text`, `insurance_type text`, `referral_source text`,
     `answers_updated_at timestamptz`.
   - `housing_status` and `unhoused` overlap: keep `unhoused`, stop writing
     `housing_status` (do not drop the column yet).

4. `..._hc_overdose_reports.sql`
   ```sql
   create table public.hc_overdose_reports (
     id uuid primary key default gen_random_uuid(),
     visit_id uuid not null references public.hc_visits(id),
     overdose_date date,
     date_is_approximate boolean not null default false,
     overdose_zip text,
     survived text check (survived in ('yes','no','unknown')),
     naloxone_given text check (naloxone_given in ('yes','no','unknown')),
     naloxone_doses int,
     possible_duplicate_of uuid references public.hc_overdose_reports(id),
     created_at timestamptz not null default now(),
     recorded_by uuid default auth.uid()
   );
   ```
   Note: this links to a visit, so it is Part 2 data. Only weekly ZIP totals
   (counts under 3 hidden) ever leave this table.

5. `..._hc_submit_check_in.sql`
   - `create function public.hc_submit_check_in(payload jsonb) returns uuid`
   - `security invoker` (RLS still applies), checks staff, upserts today's
     visit for the participant (unique index on (participant_id, visit_date)),
     updates carried answers, inserts overdose report, runs the duplicate
     flag query (same ZIP, within 2 days). Returns visit id.

## i18n

`src/i18n/en.ts`, `src/i18n/es.ts` with identical keys.
`src/i18n/overdose-questions.ts` holds the shared overdose question set.
Copy the wording from the Overdose SIM repo so it matches word for word.

## Card scanner input

USB scanners type characters then Enter. The input auto-focuses on S1, trims,
upper-cases, and submits on Enter. No camera scanning in v1.

## Error handling

- Lookup fails (network): "Can't reach the server" and keep the typed number.
- RPC fails: keep state, show "Not saved - try again".

## Testing

- Unit: reducer RESET clears every field.
- Unit: card number format regex `^HC-[A-HJ-NP-Z2-9]{8}$`.
- Manual with test cards only (never real participants): new enrollment,
  returning, already checked in today, lost card replacement, Spanish.
