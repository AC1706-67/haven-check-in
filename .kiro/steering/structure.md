---
inclusion: always
---

# Project structure

Target layout (some folders are created by the specs as they are worked):

```
haven-check-in/
  .kiro/
    steering/            rules Kiro always follows
    specs/               one folder per feature (requirements, design, tasks)
  docs/                  internal docs (keep org names out - repo is public)
  scripts/
    check-privacy.mjs    privacy / terminology / secret scan
  src/
    main.tsx
    App.tsx              router + screen switcher only (target: under 200 lines)
    screens/             one file per screen, named <Name>Screen.tsx
    components/          shared UI pieces (buttons, pick lists, layout)
    services/            all Supabase calls, one file per area
    lib/
      supabase.ts        Supabase client (the only place it is created)
      credentials/       credential provider interface (card now, MANO later)
    i18n/                English and Spanish strings, same keys in both
    types/               shared TypeScript types
  supabase/
    migrations/          SQL migrations, oldest first
    tests/               SQL tests for RLS policies
  vercel.json            security headers
```

## Current state (Dec 2026)

- `src/App.tsx` is about 870 lines and holds every screen. The specs move each
  screen into `src/screens/` one at a time.
- Placeholder files already exist in `src/screens/` for every screen in
  product.md. They render a "placeholder" message and are not wired in yet.
- `src/pages/Dashboard.jsx` is legacy JavaScript.

## Naming

- Screens: `CardScanScreen.tsx`, `ConsentScreen.tsx`, etc.
- Services: `participants.ts`, `visits.ts`, `consents.ts`, `naloxone.ts`.
- Database: tables `hc_<name>`, columns `snake_case`.
- Card prefixes: participant cards `HC-`, Naloxone partner cards `NX-`.
