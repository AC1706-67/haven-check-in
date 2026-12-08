import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { isStaff, signOut } from '../lib/auth'
import StaffSignInScreen from '../screens/StaffSignInScreen'
import { en } from '../i18n/en'

type GateState = 'loading' | 'signed_out' | 'not_staff' | 'locked' | 'ready'

type AuthGateProps = {
  // Render prop so the app can ask the gate to lock.
  children: (api: { lock: () => void }) => ReactNode
}

// Shows Staff Sign-In unless there is a Supabase session for a user in hc_staff.
// The children are unmounted when the gate is not ready, so their in-memory
// state is dropped too.
export default function AuthGate({ children }: AuthGateProps) {
  const [state, setState] = useState<GateState>('loading')
  const [lockedEmail, setLockedEmail] = useState<string | null>(null)

  const evaluate = useCallback(async () => {
    const { data } = await supabase.auth.getSession()
    if (!data.session) {
      setState('signed_out')
      return
    }
    if (await isStaff()) {
      // An idle lock stays in place until the password is entered again.
      setState(prev => (prev === 'locked' ? 'locked' : 'ready'))
    } else {
      await signOut()
      setState('not_staff')
    }
  }, [])

  useEffect(() => {
    const first = setTimeout(() => void evaluate(), 0)
    const { data: sub } = supabase.auth.onAuthStateChange(event => {
      if (event === 'SIGNED_OUT') {
        setLockedEmail(null)
        setState(prev => (prev === 'not_staff' ? prev : 'signed_out'))
      } else if (event === 'SIGNED_IN') {
        // Do not call Supabase inside this callback. Defer it.
        setTimeout(() => void evaluate(), 0)
      }
    })
    return () => {
      clearTimeout(first)
      sub.subscription.unsubscribe()
    }
  }, [evaluate])

  const lock = useCallback(() => {
    setState('locked')
    void supabase.auth.getSession().then(({ data }) => {
      setLockedEmail(data.session?.user.email ?? null)
    })
  }, [])

  if (state === 'loading') {
    return <div className="app"><p className="card-desc">{en.loading}</p></div>
  }
  if (state === 'ready') {
    return <>{children({ lock })}</>
  }
  if (state === 'locked') {
    return (
      <StaffSignInScreen
        mode="locked"
        lockedEmail={lockedEmail}
        onSuccess={() => setState('ready')}
        onSignOut={() => void signOut()}
      />
    )
  }
  return (
    <StaffSignInScreen
      notStaff={state === 'not_staff'}
      onSuccess={() => setState('ready')}
    />
  )
}
