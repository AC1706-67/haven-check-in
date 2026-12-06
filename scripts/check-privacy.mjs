#!/usr/bin/env node
// Privacy, terminology and secret scan for Haven Check-In.
// Run: npm run check:privacy
// Checks every file git would commit (tracked + new, not ignored).
// Exits 1 if anything is found.
//
// Private terms (like the organization name) are NOT written in this public
// file. Put them one per line in `.privacy-denylist.local` (ignored by git
// through the *.local rule) and the scan will look for them too.

import { execSync } from 'node:child_process'
import { readFileSync, existsSync, statSync } from 'node:fs'

const findings = []
const add = (file, line, rule, text) => findings.push({ file, line, rule, text })

const files = execSync('git ls-files --cached --others --exclude-standard', { encoding: 'utf8' })
  .split('\n')
  .map((f) => f.trim())
  .filter(Boolean)
  .filter((f) => existsSync(f) && statSync(f).isFile())

// 1. No env files in git (the file name itself can leak a key)
for (const f of files) {
  const base = f.split('/').pop()
  if (base.startsWith('.env') && base !== '.env.example') {
    add(f, 0, 'env-file', 'Env file would be committed. Remove it from git and keep it ignored.')
  }
  if (/eyJ[A-Za-z0-9_-]{10,}/.test(f)) {
    add(f, 0, 'key-in-filename', 'A key-like string is in a file name.')
  }
}

const textExt = /\.(ts|tsx|js|jsx|mjs|cjs|json|md|html|css|sql|yml|yaml|txt)$/i
const skipForTerms = (f) =>
  f.startsWith('.kiro/') || f === 'scripts/check-privacy.mjs' || f === 'package-lock.json'

// Terminology. Only the word Narcan is flagged; code names like narcan_received
// or narcanTotal are allowed (renaming them breaks reports).
const bannedTerms = [
  { re: /\bNarcan\b|\bNARCAN\b/, say: 'Naloxone' },
  { re: /harm[ -]reduction/i, say: 'compassionate care / peer recovery services / wellness supplies' },
  { re: /\bhomeless(ness)?\b/i, say: 'unhoused situation' },
  { re: /\b(clients|patients)\b/i, say: 'participants' },
  { re: /42 CFR Part 2 compliant/i, say: 'designed around 42 CFR Part 2 and HIPAA de-identification principles' },
]

let privateTerms = []
if (existsSync('.privacy-denylist.local')) {
  privateTerms = readFileSync('.privacy-denylist.local', 'utf8')
    .split('\n')
    .map((t) => t.trim())
    .filter((t) => t && !t.startsWith('#'))
}

const jwtRe = /eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/
const secretRe = /(service_role|SUPABASE_SERVICE_ROLE|sb_secret_)/i

for (const f of files) {
  if (!textExt.test(f) || f === 'package-lock.json') continue
  const lines = readFileSync(f, 'utf8').split('\n')
  lines.forEach((text, i) => {
    const n = i + 1
    if (f !== 'scripts/check-privacy.mjs') {
      if (jwtRe.test(text)) add(f, n, 'jwt', 'Looks like a JWT / API key.')
      if (secretRe.test(text) && !f.startsWith('.kiro/')) add(f, n, 'secret', 'Mentions a service role / secret key.')
    }
    if (!skipForTerms(f)) {
      for (const t of bannedTerms) {
        if (t.re.test(text)) add(f, n, 'terminology', `Use "${t.say}" instead: ${text.trim().slice(0, 100)}`)
      }
      for (const term of privateTerms) {
        if (text.toLowerCase().includes(term.toLowerCase())) {
          add(f, n, 'private-term', 'Private term from .privacy-denylist.local found (public repo).')
        }
      }
    }
    if (f.startsWith('src/services/') && /console\.log\(/.test(text)) {
      add(f, n, 'console-log', 'No console.log in services (could leak participant data).')
    }
    if (f.startsWith('src/') && /\b(localStorage|sessionStorage|indexedDB)\b/.test(text)) {
      add(f, n, 'browser-storage', 'Do not store data in browser storage.')
    }
    if ((f.startsWith('src/') || f.startsWith('.kiro/')) && /[^\x00-\x7F]/.test(text)) {
      add(f, n, 'non-ascii', 'Non-ASCII character (Kiro corrupts these). Use plain ASCII.')
    }
  })
}

if (findings.length === 0) {
  console.log('Privacy check passed.')
  process.exit(0)
}

console.log(`Privacy check found ${findings.length} problem(s):\n`)
for (const x of findings) {
  console.log(`[${x.rule}] ${x.file}${x.line ? ':' + x.line : ''}  ${x.text}`)
}
process.exit(1)
