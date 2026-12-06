# Requirements: Front-Desk Check-In

## Introduction

The main flow. Staff scan or type a participant card, the app routes to new
enrollment or returning check-in, records today's services, an optional
overdose report, and shows a confirmation. Covers screens S1 to S6 and S10.

The exact list of enrollment questions is NOT final. It must match the
deliverables the front desk collects today (Andres will copy them from the
front-desk computer). Questions marked [PENDING] are placeholders until then.

## Glossary

- Participant card: physical card printed with a card number `HC-XXXXXX`
  (random, see Req 7). Later it can also carry a MANO credential.
- Enrollment: first visit. Consent + enrollment questions + card issued.
- Visit: one check-in on one day. At most one visit per participant per day
  (extra services that day update the same visit).
- Unduplicated count: number of different participants in a period.

## Requirements

### Requirement 1: Card Scan home screen (S1)

**User story:** As staff, I want one screen where I scan or type a card, so
the right flow opens automatically.

1. THE SYSTEM SHALL show a card number field that accepts a USB/Bluetooth
   scanner (keyboard input ending with Enter) and manual typing.
2. WHEN the card starts with `NX-` THE SYSTEM SHALL open Naloxone Pickup (S7).
3. WHEN the card starts with `HC-` and is active THE SYSTEM SHALL open
   Today's Visit (S4) with the participant's carried-forward answers.
4. IF the card is not found THEN THE SYSTEM SHALL say "Card not found" and
   offer "Start new enrollment" and "Try again". It SHALL NOT reveal whether
   similar card numbers exist.
5. IF the card is deactivated (lost or replaced) THEN THE SYSTEM SHALL say so
   and point staff to Card Management (S10).
6. THE SYSTEM SHALL show a "New participant" button that opens Consent (S2).
7. THE SYSTEM SHALL show today's visit count and unduplicated count for today
   in a small header (numbers only).

### Requirement 2: Already checked in today

1. WHEN a returning participant already has a visit today THE SYSTEM SHALL
   open that visit for editing (add services) instead of creating a second
   visit, and SHALL show "Already checked in today - adding services".
2. WHEN a shower was already recorded today THE SYSTEM SHALL show it as
   already used.

### Requirement 3: Consent (S2)

**User story:** As a participant, I want to know how my information is used
and choose what I share.

1. THE SYSTEM SHALL show the 42 CFR Part 2 confidentiality notice in English
   or Spanish (staff can switch).
2. THE SYSTEM SHALL record three separate consents: (a) Part 2 notice
   acknowledged, (b) demographics consent, (c) TEPAP consent. Each is saved
   with the consent type, wording version and timestamp.
3. WHEN demographics consent is declined THE SYSTEM SHALL skip the optional
   demographic questions and still enroll and serve the participant.
4. WHEN TEPAP consent is declined THE SYSTEM SHALL hide the TEPAP Food service.
5. [OPEN DECISION] Signature capture. Today a drawn signature is planned
   (`consent_signature_url`). A signature image can identify a person. The
   recommended default is a tap-to-acknowledge checkbox recorded by staff,
   unless a funder requires a signature. Confirm with leadership before
   building signature capture.
6. [PENDING] Wording of the demographics and TEPAP consents. Andres is asking
   the regional health information exchange for their universal electronic
   consent form.

### Requirement 4: Enrollment questions (S3)

1. THE SYSTEM SHALL collect only: age range, gender, race (multi-select),
   ethnicity, preferred language, veteran status, ZIP code (5 digits, or
   "no ZIP / unhoused situation"), insurance (yes/no + type: Medicaid,
   Medicare, private, other, unknown), how did you hear about us (pick list),
   opioid use, stimulant use, referred to MOUD/MAT, currently on MOUD/MAT,
   unhoused situation (yes/no/prefer not to say).
2. THE SYSTEM SHALL ask about housing once only (the duplicate housing
   question is removed).
3. Every question SHALL have "Prefer not to say".
4. THE SYSTEM SHALL NOT ask for name, date of birth, street address, phone,
   or email. (The current screen asks for address and phone/email and then
   throws them away - remove those fields.)
5. [PENDING] TEPAP eligibility fields (household size, categorical
   eligibility, household crisis). Confirm with the front desk which of
   these TEPAP actually requires the center to keep, and whether they can be
   recorded as yes/no eligibility instead of raw answers.
6. [PENDING] Final list from the front-desk deliverables sheet.
7. WHEN enrollment is saved THE SYSTEM SHALL issue a new random card number,
   show it large on screen, and allow printing it.

### Requirement 5: Today's Visit (S4)

1. THE SYSTEM SHALL show services as large tap buttons: Shower, TEPAP Food,
   Naloxone (with quantity), Clothing, Mail Pickup, Laundry, Respite,
   Referral (with referral type pick list, no free text by default),
   Peer Coaching. [PENDING final service list]
2. THE SYSTEM SHALL show the carried-forward answers (substance use, MOUD,
   unhoused situation) with a quick "Still the same?" confirm, so staff do not
   re-ask every question.
3. WHEN staff change a carried-forward answer THE SYSTEM SHALL save the new
   answer and keep the date it changed.
4. THE SYSTEM SHALL ask "Did you witness or experience an overdose since your
   last visit?" WHEN yes THE SYSTEM SHALL open Overdose Report (S5).
5. Free-text referral notes SHALL be off by default (free text invites names).

### Requirement 6: Overdose Report (S5)

1. THE SYSTEM SHALL use the shared overdose question set (same wording and
   pick lists, English and Spanish, as Compassionate Log and Overdose SIM),
   stored in `src/i18n/overdose-questions.ts`.
2. THE SYSTEM SHALL record the overdose date exactly when the participant
   knows it, otherwise the week, plus a "date is approximate" flag.
3. THE SYSTEM SHALL record ZIP code where it happened, whether the person
   survived (yes/no/unknown), whether Naloxone was given, how many doses.
4. THE SYSTEM SHALL NOT record the name or description of the person who
   overdosed.
5. WHEN another front-desk overdose report in the same ZIP is within 2 days
   of this one THE SYSTEM SHALL flag both as "possible same event" for staff
   review (it SHALL NOT merge them automatically).

### Requirement 7: Card numbers

1. THE SYSTEM SHALL generate card numbers as `HC-` + 8 random characters from
   an alphabet without look-alike characters (no 0/O, 1/I/L), generated in the
   database, unique.
2. THE SYSTEM SHALL NOT generate card numbers from a row count (the current
   method can give two people the same number).

### Requirement 8: Check-In Complete (S6)

1. THE SYSTEM SHALL show "Check-in complete" and the services recorded, then
   return to Card Scan after 8 seconds or when staff tap Done.
2. THE SYSTEM SHALL clear all participant state when leaving this screen.

### Requirement 9: Card Management (S10)

1. THE SYSTEM SHALL let staff mark a card lost and issue a replacement card
   linked to the same participant record (history stays together, so
   unduplicated counts stay correct).
2. THE SYSTEM SHALL let staff deactivate a card.
3. THE SYSTEM SHALL require typing the old card number to replace it.

### Requirement 10: Language

1. THE SYSTEM SHALL offer English and Spanish on S1 to S6, switchable at any
   time without losing answers.

### Requirement 11: Saving

1. WHEN staff finish a check-in THE SYSTEM SHALL save visit, services,
   updated answers and any overdose report in ONE database call (an RPC), so
   a check-in is either fully saved or not saved at all.
2. IF saving fails THEN THE SYSTEM SHALL keep the answers on screen and show
   "Not saved - try again" (never silently drop).
