# Tasks: MANO Integration Readiness

Do these alongside spec 02 (they touch the same files). Phase 2 itself is
not in this list.

- [ ] 1. Create `src/lib/credentials/types.ts`, `cardProvider.ts`, `index.ts`
  - _Requirements: 1.1, 1.2, 1.3_
- [ ] 2. Make CardScanScreen call the provider instead of the participants
  service directly
  - _Requirements: 1.1_
- [ ] 3. Migration `hc_credential_type` (credential_type on hc_visits)
  - _Requirements: 2.1, 2.2_
- [ ] 4. Andres decides: drop `hc_participants.wallet_address`
  - _Requirements: 3.1_
- [ ] 5. Write the unduplicated-count decision into
  `docs/decisions/mano-unduplicated-counts.md` once chosen
  - _Requirements: 5.1_
- [ ] 6. Andres decides the repo license
  - _Requirements: 7.3_
- [ ] 7. `npm run check` clean
