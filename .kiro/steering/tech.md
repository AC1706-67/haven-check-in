---
inclusion: always
---

# Tech stack and commands

## Stack

- React 19 + TypeScript + Vite (single-page app, used as a kiosk-style PWA)
- Supabase (shared project vitwypicporqpeefwsjs) for auth and data
- Vercel hosting, auto-deploys from the `main` branch on GitHub
- Node 24

## Shared backend warning

The Supabase project is SHARED with Compassionate Log and the Salvavida KPI
Dashboard. This app only owns tables that start with `hc_`.
- Never change, drop or rename a table that does not start with `hc_`.
- Never change the shared anon key or auth settings without checking the
  other two apps.
- Overdose SIM has its OWN Supabase project. Never connect to it from here.

## Database changes

- Every schema or policy change is a SQL migration file in
  `supabase/migrations/` named `YYYYMMDDHHMMSS_short_name.sql`.
- Do not make schema changes by clicking in the Supabase dashboard.
- Every new `hc_` table gets Row Level Security turned on in the same
  migration, with policies for the `authenticated` role that check
  membership in `hc_staff`. No policies for `anon`.
- Functions that use SECURITY DEFINER must set `search_path = ''` and use
  fully qualified names (public.table_name).

## Commands (run in the Kiro IDE terminal, inside the repo folder)

- `npm run dev` - start local dev server
- `npm run build` - type check and build. Must be clean before any push.
- `npm run lint` - lint
- `npm run check:privacy` - privacy, terminology and secret scan
- `npm run check` - lint + privacy scan + build (run before every push)

## Rules for generated code

- Plain ASCII only in source files and docs. No em dashes, no curly quotes,
  no emoji, no checkmark characters. Kiro corrupts them. In JSX use
  `{'\u2713'}` if a checkmark is really needed.
- TypeScript only for new files (.ts / .tsx). `src/pages/Dashboard.jsx` is
  legacy JS and should be converted when the dashboard spec is worked.
- No `console.log` of participant data, card numbers or answers. Log error
  codes only.
- All Supabase calls go through `src/services/`. Screens never import the
  Supabase client directly.
- Env variables: `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` only. Never
  put a service role key in this app. Never commit any `.env*` file.
- Never push to GitHub (and so never deploy to Vercel) until `npm run build`
  is clean.
