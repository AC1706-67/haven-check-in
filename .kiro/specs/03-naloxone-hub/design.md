# Design: Naloxone Hub

## Existing pieces

- Tables: `hc_naloxone_orgs` (org_name, contact fields, card_number,
  is_active, share_with_region10), `hc_naloxone_inventory` (org_id,
  units_on_hand), `hc_naloxone_pickups` (org_id, pickup_date,
  units_picked_up, recipient_name, recipient_org, notes, recorded_by text).
- Service: `src/services/naloxone.ts` (card lookup, registration, pickups).
- Function: `get_hc_region10_monthly_totals()`.

## Changes

1. Move the Naloxone screens out of App.tsx into
   `src/screens/NaloxonePickupScreen.tsx` (S7) and
   `src/screens/NaloxonePickupCompleteScreen.tsx` (S8).
2. Store cases and singles separately. Migration
   `..._hc_naloxone_pickup_units.sql` adds `cases int not null default 0`,
   `singles int not null default 0`, `recorded_by_user uuid default auth.uid()`.
   Keep `units_picked_up` filled as the computed total for old reports
   (units per case is a setting, ask Andres - default 12 is a GUESS, confirm).
3. RPC `hc_record_naloxone_pickup(org_card text, cases int, singles int)`
   inserts the pickup and updates inventory in one transaction.
4. Stop writing free-text `notes` from the kiosk (free text invites names).

## Testing

- Test NX- card for a fake org only. Check inventory drops by the right amount.
