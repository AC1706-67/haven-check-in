# Creates .env.local for local development (npm run dev).
# Run from the repo folder:  python scripts/make-env-local.py
# It asks for the values so they never appear in a command or in chat.
# .env.local is ignored by git. Never commit it.

import os

url = input("Paste VITE_SUPABASE_URL (https://....supabase.co): ").strip()
key = input("Paste VITE_SUPABASE_ANON_KEY (the anon / publishable key, NOT service role): ").strip()

if not url.startswith("https://") or not url.endswith(".supabase.co"):
    raise SystemExit("That URL does not look like a Supabase project URL. Nothing written.")
if not key:
    raise SystemExit("Key was empty. Nothing written.")

path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".env.local")
with open(path, "w", encoding="ascii", newline="\n") as f:
    f.write(f"VITE_SUPABASE_URL={url}\n")
    f.write(f"VITE_SUPABASE_ANON_KEY={key}\n")

print("Wrote .env.local (ignored by git).")
