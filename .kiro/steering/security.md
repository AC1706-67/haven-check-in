---
inclusion: always
---

# Security rules

## Access

- Every screen except Staff Sign-In requires a signed-in Supabase user who is
  listed in `hc_staff`.
- The Supabase policies already require this (as of Dec 2026, all hc_ tables
  allow only `authenticated` users in `hc_staff`). The front end must sign in
  or every read returns nothing and every write fails.
- The kiosk locks after 5 minutes with no activity and returns to Staff
  Sign-In (or a PIN unlock screen, see spec 01).
- Sign out clears all in-memory participant state.

## Data handling in the browser

- Do not store participant answers, card numbers or visit data in
  localStorage, sessionStorage, IndexedDB or cookies.
- Clear participant state when a check-in finishes or is cancelled, so the
  next participant never sees the previous one's answers.
- Never put participant data in the URL.

## Card numbers

- New card numbers are random, not sequential (sequential numbers can be
  guessed and collide when two desks enroll at once).
- Card lookups go through one service function with rate limiting in the UI
  (block after 5 failed lookups in a minute).

## Secrets

- Only the Supabase URL and anon key are allowed in the front end.
- Never commit `.env`, `.env.local` or any file whose name starts with `.env`.
- Never paste keys into chat, issues or commits.

## Before every push

Run `npm run check` (lint + privacy scan + build). All three must pass.

## Headers

`vercel.json` sets security headers (CSP, frame blocking, no referrer,
no sniffing). Do not remove them. If a new outside domain is needed, add it
to the CSP on purpose.
