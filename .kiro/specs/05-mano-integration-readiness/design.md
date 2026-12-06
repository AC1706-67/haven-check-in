# Design: MANO Integration Readiness

## Credential provider interface

`src/lib/credentials/types.ts`
```ts
export type CredentialType = 'card' | 'mano'

export type ResolvedSubject =
  | { kind: 'card'; participantId: string; cardNumber: string }
  | { kind: 'mano'; dailyTag: string }   // Phase 2: verified nullifier, no identity

export type ResolveResult =
  | { ok: true; subject: ResolvedSubject }
  | { ok: false; reason: 'not_found' | 'inactive' | 'already_today' | 'error' }

export interface CredentialProvider {
  type: CredentialType
  resolve(input: string): Promise<ResolveResult>
}
```

`src/lib/credentials/cardProvider.ts` wraps `getParticipantByCard`.
`src/lib/credentials/index.ts` picks the provider from
`import.meta.env.VITE_CREDENTIAL_MODE` (default 'card').

## Database (migration `..._hc_credential_type.sql`, show Andres first)

```sql
alter table public.hc_visits
  add column credential_type text not null default 'card'
  check (credential_type in ('card','mano'));
-- Phase 2 (not now): allow participant_id null when credential_type = 'mano',
-- add mano_daily_tag text unique per visit_date.
-- Decision needed: alter table public.hc_participants drop column wallet_address;
```
`on_chain_hash` stays unused and nullable until Phase 2 decides its meaning.

## How Phase 2 would plug in (for reference, not built now)

1. Participant taps card or phone; a MANO client (from the MANO package)
   produces a `checkIn` proof.
2. Haven Check-In verifies the proof result through the MANO API/package and
   gets back a daily tag (nullifier) and "valid".
3. `ManoProvider.resolve()` returns `{ kind: 'mano', dailyTag }`.
4. `hc_submit_check_in` stores the visit with `credential_type = 'mano'`,
   no participant id, date only.

## Why this matters

Without the interface, card lookups are spread through App.tsx and every
service. With it, Phase 2 adds one provider file and one migration.
