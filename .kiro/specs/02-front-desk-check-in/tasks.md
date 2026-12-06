# Tasks: Front-Desk Check-In

Do spec 01 (staff sign-in) first, or nothing will save.

- [ ] 0. Gather inputs (Andres, not code)
  - [ ] 0.1 Copy the list of deliverables collected at the front desk today
    into `docs/front-desk-deliverables.md` (no org name)
    - _Requirements: 4.5, 4.6, 5.1_
  - [ ] 0.2 Decide signature capture vs tap-to-acknowledge
    - _Requirements: 3.5_
  - [ ] 0.3 Get consent wording (regional HIE universal consent form)
    - _Requirements: 3.6_
  - [ ] 0.4 Decide hc_cards table vs card_status column
    - _Requirements: 9.1_

- [ ] 1. State and i18n foundation
  - [ ] 1.1 Create `src/state/checkInReducer.ts` with RESET
    - _Requirements: 8.2_
  - [ ] 1.2 Create `src/i18n/en.ts`, `src/i18n/es.ts`, `src/i18n/index.ts`
    - _Requirements: 10.1_
  - [ ] 1.3 Create `src/i18n/overdose-questions.ts` copied word for word from
    the shared question set
    - _Requirements: 6.1_

- [ ] 2. Database migrations (write files, show Andres, then apply)
  - [ ] 2.1 `hc_card_numbers` migration (random card numbers, status)
    - _Requirements: 7.1, 7.2, 9.1_
  - [ ] 2.2 `hc_consents` migration with RLS
    - _Requirements: 3.2_
  - [ ] 2.3 `hc_demographics_v2` migration (zip, insurance, referral source)
    - _Requirements: 4.1, 4.2_
  - [ ] 2.4 `hc_overdose_reports` migration with RLS
    - _Requirements: 6.2, 6.3, 6.5_
  - [ ] 2.5 `hc_submit_check_in` RPC + unique index (participant_id, visit_date)
    - _Requirements: 2.1, 11.1_

- [ ] 3. Services
  - [ ] 3.1 `src/services/consents.ts`
    - _Requirements: 3.2_
  - [ ] 3.2 `src/services/checkIn.ts` calling the RPC
    - _Requirements: 11.1, 11.2_
  - [ ] 3.3 Remove `generateCardNumber` row-count method
    - _Requirements: 7.2_

- [ ] 4. Screens (replace placeholders one at a time; run `npm run build` after each)
  - [ ] 4.1 `CardScanScreen.tsx` (S1) with prefix routing and today's counts
    - _Requirements: 1.1-1.7_
  - [ ] 4.2 `ConsentScreen.tsx` (S2), three consents
    - _Requirements: 3.1-3.4_
  - [ ] 4.3 `EnrollmentScreen.tsx` (S3), remove address and phone/email fields
    - _Requirements: 4.1-4.4, 4.7_
  - [ ] 4.4 `VisitScreen.tsx` (S4) with carried-forward confirm
    - _Requirements: 2.1, 2.2, 5.1-5.5_
  - [ ] 4.5 `OverdoseReportScreen.tsx` (S5)
    - _Requirements: 6.1-6.5_
  - [ ] 4.6 `CheckInCompleteScreen.tsx` (S6) with auto-return
    - _Requirements: 8.1, 8.2_
  - [ ] 4.7 `CardManagementScreen.tsx` (S10)
    - _Requirements: 9.1-9.3_

- [ ] 5. Wire up
  - [ ] 5.1 Reduce App.tsx to a screen switcher using the reducer
    - _Requirements: 8.2_
  - [ ] 5.2 Replace "MANO" header text on screens with "Haven Check-In"
    - _Requirements: product steering_
  - [ ] 5.3 Replace every on-screen "Narcan" with "Naloxone"
    - _Requirements: privacy steering_

- [ ] 6. Verify
  - [ ] 6.1 `npm run check` clean
  - [ ] 6.2 Manual test with test cards only (list in design.md Testing)
