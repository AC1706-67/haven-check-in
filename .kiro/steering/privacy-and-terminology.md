---
inclusion: always
---

# Privacy and terminology rules (non-negotiable)

## Terminology

Use these words in every screen, string, comment, doc and commit message:

| Use | Never use |
|-----|-----------|
| Naloxone | Narcan |
| participants | clients, patients |
| compassionate care, peer recovery services | harm reduction |
| unhoused situation | homelessness, homeless |
| wellness supplies | harm reduction supplies |

Existing database columns named `narcan_received` and `narcan_quantity` stay
as they are (renaming breaks reports). Never show those names on screen.

## What the app must never collect about participants

- Names (first, last, nickname)
- Date of birth (age RANGE only)
- Street address (ZIP code only)
- Phone number or email
- Government ID, SSN, Medicaid ID or any other ID number
- Photos, or images of a signature (open decision - see spec 02)
- Immigration status
- Criminal history

## Data rules

1. Front-desk answers are 42 CFR Part 2 records.
2. Leadership and reports see aggregate counts only. Any count under 3 is
   shown as "<3" (small-cell suppression).
3. Other apps only ever receive weekly ZIP totals with counts under 3 hidden.
4. Overdose reports at the front desk keep the exact date when the
   participant knows it (leadership compares against police reports).
   Anonymous layers (MANO, public totals) keep rounded times only (hour,
   week, month).
5. Consent is recorded per type (42 CFR Part 2 notice, demographics, TEPAP)
   with the version of the wording shown and the date/time. A participant
   can decline demographics and still get services.
6. Never write "42 CFR Part 2 compliant". Write "designed around 42 CFR Part 2
   and HIPAA de-identification principles".

## Public repo rules

This GitHub repo is PUBLIC. In the repo (code, docs, README, commits):
- No organization name, street address, or leadership names.
- No real participant data, ever, including in test seeds.
- No claims that the app is in use or serves a population.
