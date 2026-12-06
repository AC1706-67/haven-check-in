# Requirements: Naloxone Hub

## Introduction

The center is a regional Naloxone distribution hub. Partner organization reps
come to the front desk with an `NX-` card and pick up Naloxone (cases and
singles). Covers S7 (Naloxone Pickup) and S8 (Pickup Complete). This flow is
about organizations, not participants, and stays separate from check-ins.

## Requirements

### Requirement 1: Pickup (S7)

1. WHEN an `NX-` card is scanned on S1 THE SYSTEM SHALL look up the partner
   org in `hc_naloxone_orgs` by card number and show the org name.
2. IF the org is inactive or not found THEN THE SYSTEM SHALL say so and not
   record a pickup.
3. THE SYSTEM SHALL record cases and singles as whole numbers from 0 to 999,
   and require at least one to be above 0.
4. THE SYSTEM SHALL record the pickup date, the org, the quantities and the
   staff user who recorded it (from the session).
5. THE SYSTEM SHALL record the rep's first name only if the hub's reporting
   requires it. [OPEN DECISION - `recipient_name` exists today; default to
   not collecting it.]

### Requirement 2: Inventory

1. WHEN a pickup is saved THE SYSTEM SHALL reduce the hub's units on hand in
   `hc_naloxone_inventory` in the same database call.
2. IF a pickup would take inventory below 0 THEN THE SYSTEM SHALL warn staff
   and still allow saving with a flag (stock counts can be out of date).

### Requirement 3: Pickup Complete (S8)

1. THE SYSTEM SHALL show the org name and quantities, then return to S1 after
   8 seconds or on Done.

### Requirement 4: Totals

1. THE SYSTEM SHALL provide monthly totals by org for the regional report
   using the existing function `get_hc_region10_monthly_totals()`.
2. WHERE an org has `share_with_region10 = false` THE SYSTEM SHALL leave its
   name out of shared reports and show it only as part of the total.

### Requirement 5: Terminology

1. Every on-screen label SHALL say "Naloxone", never "Narcan".
