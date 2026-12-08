import { supabase } from './supabase'

// Staff authentication helpers.
// The failed-attempt counter lives in memory only. A page reload resets it.

export type SignInResult =
  | { ok: true }
  | { ok: false; reason: 'invalid' | 'not_staff' | 'locked_out' | 'network' }

const MAX_FAILURES = 5
const FAILURE_WINDOW_MS = 5 * 60 * 1000
const LOCKOUT_MS = 60 * 1000

let failureTimes: number[] = []
let lockedUntil = 0

// Milliseconds left before sign-in is allowed again (0 when allowed).
export function lockoutRemainingMs(): number {
  return Math.max(0, lockedUntil - Date.now())
}

function recordFailure(): void {
  const now = Date.now()
  failureTimes = failureTimes.filter(t => now - t < FAILURE_WINDOW_MS)
  failureTimes.push(now)
  if (failureTimes.length >= MAX_FAILURES) {
    lockedUntil = now + LOCKOUT_MS
    failureTimes = []
  }
}

function clearFailures(): void {
  failureTimes = []
  lockedUntil = 0
}

// True when the signed-in user has a row in hc_staff.
// Policy hc_staff_select_own lets a user read only their own row.
export async function isStaff(): Promise<boolean> {
  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData.user) return false
  const { data, error } = await supabase
    .from('hc_staff')
    .select('user_id')
    .eq('user_id', userData.user.id)
    .maybeSingle()
  if (error) {
    console.error('hc_staff lookup failed', error.code)
    return false
  }
  return data !== null
}

export async function signOut(): Promise<void> {
  const { error } = await supabase.auth.signOut()
  if (error) console.error('sign out failed', error.status)
}

function isNetworkError(error: { status?: number; name?: string }): boolean {
  return error.status === 0 || error.status === undefined || error.name === 'AuthRetryableFetchError'
}

export async function signIn(email: string, password: string): Promise<SignInResult> {
  if (lockoutRemainingMs() > 0) return { ok: false, reason: 'locked_out' }

  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (error) {
    if (isNetworkError(error)) return { ok: false, reason: 'network' }
    recordFailure()
    return { ok: false, reason: lockoutRemainingMs() > 0 ? 'locked_out' : 'invalid' }
  }

  if (!(await isStaff())) {
    await signOut()
    return { ok: false, reason: 'not_staff' }
  }

  clearFailures()
  return { ok: true }
}
