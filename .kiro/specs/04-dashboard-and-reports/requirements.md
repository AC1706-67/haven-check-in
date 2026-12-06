# Requirements: Dashboard and Reports

## Introduction

Staff and leadership need counts, not records. Covers S9 (Staff Dashboard)
and S11 (Reports, later). The current dashboard is `src/pages/Dashboard.jsx`
(legacy JS, uses recharts).

## Requirements

### Requirement 1: Staff Dashboard (S9)

1. THE SYSTEM SHALL show for today, this week and this month: total visits,
   unduplicated participants, new enrollments, and counts per service.
2. THE SYSTEM SHALL show Naloxone given to participants and Naloxone picked up
   by partner orgs as two separate numbers (never added together).
3. THE SYSTEM SHALL NOT show card numbers, individual visits or any per-person
   list.
4. THE SYSTEM SHALL show any count under 3 as "<3" (except the staff's own
   "today" totals at the front desk, which are needed to run the desk).

### Requirement 2: Counts come from the database

1. THE SYSTEM SHALL compute counts in Postgres functions (not by downloading
   rows to the browser), e.g. `hc_dashboard_counts(period text)`.
2. Unduplicated counts SHALL count distinct participants (so a replaced card
   still counts as the same person - depends on spec 02 card design).

### Requirement 3: Reports (S11, later)

1. WHERE the staff user is an admin THE SYSTEM SHALL export monthly aggregate
   totals as CSV, matching the funder deliverables list.
2. Exports SHALL apply small-cell suppression (counts under 3 shown as "<3").
3. THE SYSTEM SHALL produce weekly ZIP totals of overdose reports for sharing
   with other apps, with counts under 3 hidden, and SHALL label them
   "staff-recorded" so they are shown next to (never added to) public totals.

### Requirement 4: Convert to TypeScript

1. THE SYSTEM SHALL replace `src/pages/Dashboard.jsx` with
   `src/screens/DashboardScreen.tsx`.
