# Requirements: MANO Integration Readiness (Phase 2 prep)

## Introduction

MANO (Anonymous Haven's product, repo midnight-id / mano-midnight) proves a
participant is enrolled and has not checked in yet today, without revealing
who they are, using zero-knowledge proofs on Midnight. It is NOT connected to
Haven Check-In and stays in its own repo.

This spec does NOT build the integration. It makes small choices now so that
plugging MANO in later is a swap, not a rewrite.

## Requirements

### Requirement 1: One door for identity (credential provider)

1. THE SYSTEM SHALL resolve "who is checking in" only through an interface in
   `src/lib/credentials/` (`CredentialProvider`). Screens and the check-in
   service SHALL NOT query `hc_participants` by card number directly.
2. THE SYSTEM SHALL ship one provider now: `CardProvider` (card number lookup).
3. THE SYSTEM SHALL select the provider with an env setting
   `VITE_CREDENTIAL_MODE` = `card` (default). `mano` and `both` are reserved
   for Phase 2 and SHALL show "not available yet" if set.

### Requirement 2: Visits do not depend on how identity was proven

1. THE SYSTEM SHALL record on each visit how the subject was verified
   (`credential_type`: 'card' now, 'mano' later).
2. Visit and service data SHALL be the same shape for both credential types.

### Requirement 3: No persistent identifiers

1. THE SYSTEM SHALL NOT store wallet addresses, DIDs or any other identifier
   that follows a participant across systems. `hc_participants.wallet_address`
   is unused today and SHALL be dropped (decision for Andres).
2. THE SYSTEM SHALL NOT hold, log or transmit a participant's MANO secret
   key. Only the participant's card/device holds it.

### Requirement 4: Time rounding for anonymous records

1. WHERE a visit is verified by MANO THE SYSTEM SHALL store only the date
   (no time of day), matching the "rounded times in anonymous layers" rule.

### Requirement 5: Unduplicated counts with MANO (open design question)

MANO's nullifier is per day, so it proves "not checked in twice today" but
by design cannot link the same person across days. Funders want monthly
unduplicated counts. Before Phase 2 one of these must be chosen:
- (a) Add a second nullifier per reporting period (for example per month,
  scoped to the epoch) so monthly unduplicated counts are possible, still
  without identity.
- (b) Report unduplicated counts from card-based enrollments only, and MANO
  check-ins as visit counts.
- (c) Another design from the MANO repo.
1. THE SYSTEM SHALL keep this question open and documented here; it SHALL NOT
   be solved by adding a persistent identifier.

### Requirement 6: Card stock

1. THE SYSTEM SHALL keep printed card numbers short and scanner-friendly so
   the same physical card can later also carry a MANO credential (for example
   a QR code or NFC chip). [OPEN: card format for Phase 2]

### Requirement 7: Clean boundary between repos and owners

1. THE SYSTEM SHALL NOT copy MANO contract or circuit code into this repo.
   Integration will be through a published package or an API.
2. Haven Check-In is built for the drop-in center; MANO is Anonymous Haven's.
   Keep code, names and repos separate.
3. This repo has no LICENSE file. [OPEN: choose a license; MANO is Apache-2.0.]
