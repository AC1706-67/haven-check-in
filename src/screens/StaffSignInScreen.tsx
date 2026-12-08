import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { signIn, lockoutRemainingMs } from '../lib/auth'
import { en } from '../i18n/en'
import { es } from '../i18n/es'

type StaffSignInScreenProps = {
  // 'signin' = normal sign-in. 'locked' = idle lock, password only.
  mode?: 'signin' | 'locked'
  // Email of the signed-in staff user (locked mode only).
  lockedEmail?: string | null
  // Show the "not set up for the front desk" message.
  notStaff?: boolean
  onSuccess: () => void
  onSignOut?: () => void
}

type ErrorKey = 'errorInvalid' | 'errorNotStaff' | 'errorNetwork' | 'errorLockedOut'

export default function StaffSignInScreen({
  mode = 'signin',
  lockedEmail = null,
  notStaff = false,
  onSuccess,
  onSignOut,
}: StaffSignInScreenProps) {
  const [lang, setLang] = useState<'en' | 'es'>('en')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [errorKey, setErrorKey] = useState<ErrorKey | null>(null)
  const [waitSeconds, setWaitSeconds] = useState(0)

  const t = lang === 'en' ? en : es
  const locked = mode === 'locked'

  // Count down the 60 second sign-in pause.
  useEffect(() => {
    if (waitSeconds <= 0) return
    const id = setInterval(() => {
      setWaitSeconds(Math.ceil(lockoutRemainingMs() / 1000))
    }, 500)
    return () => clearInterval(id)
  }, [waitSeconds])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const address = locked ? (lockedEmail ?? '') : email
    if (busy || waitSeconds > 0 || !address || !password) return
    setBusy(true)
    setErrorKey(null)
    const result = await signIn(address, password)
    setBusy(false)
    setPassword('')
    if (result.ok) {
      onSuccess()
      return
    }
    if (result.reason === 'locked_out') {
      setWaitSeconds(Math.max(1, Math.ceil(lockoutRemainingMs() / 1000)))
      setErrorKey('errorLockedOut')
    } else if (result.reason === 'not_staff') {
      setErrorKey('errorNotStaff')
    } else if (result.reason === 'network') {
      setErrorKey('errorNetwork')
    } else {
      setErrorKey('errorInvalid')
    }
  }

  const shownKey: ErrorKey | null = errorKey ?? (notStaff ? 'errorNotStaff' : null)
  const errorText = shownKey
    ? t[shownKey].replace('{s}', String(Math.max(waitSeconds, 1)))
    : null
  const disabled = busy || waitSeconds > 0

  return (
    <div className="app">
      <div className="screen signin-screen">
        <div className="header">
          <h1 className="app-title">Haven Check-In</h1>
        </div>
        <form className="card" onSubmit={handleSubmit}>
          <h2 className="card-title">{locked ? t.unlockTitle : t.signInTitle}</h2>
          {locked && <p className="card-desc">{t.unlockHelp}</p>}

          {!locked && (
            <div className="field-group">
              <label className="field-label" htmlFor="staff-email">{t.email}</label>
              <input
                id="staff-email"
                className="input"
                type="email"
                autoComplete="username"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
          )}

          <div className="field-group">
            <label className="field-label" htmlFor="staff-password">{t.password}</label>
            <input
              id="staff-password"
              className="input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          {errorText && (
            <p role="alert" style={{ color: '#EF4444', fontSize: '13px', marginTop: '8px' }}>
              {errorText}
            </p>
          )}

          <button className="btn btn-primary" type="submit" disabled={disabled}>
            {busy ? t.signingIn : locked ? t.unlock : t.signIn}
          </button>

          <div className="btn-row">
            <button className="btn btn-ghost" type="button" onClick={() => setLang(lang === 'en' ? 'es' : 'en')}>
              {t.language}
            </button>
            {locked && onSignOut && (
              <button className="btn btn-ghost" type="button" onClick={onSignOut}>
                {t.signOut}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}
