import { useEffect, useRef } from 'react'

export const IDLE_LOCK_MS = 5 * 60 * 1000

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'touchstart'] as const

// Calls onLock after 5 minutes with no touch, click or key press.
// The timer is in memory only. Nothing is written to browser storage.
export function useIdleLock(onLock: () => void, timeoutMs: number = IDLE_LOCK_MS): void {
  const onLockRef = useRef(onLock)
  useEffect(() => {
    onLockRef.current = onLock
  }, [onLock])

  useEffect(() => {
    let lastActivity = Date.now()
    let timer: ReturnType<typeof setTimeout>

    const lock = () => onLockRef.current()

    const arm = () => {
      clearTimeout(timer)
      timer = setTimeout(lock, timeoutMs)
    }

    const onActivity = () => {
      lastActivity = Date.now()
      arm()
    }

    // Browsers slow timers in hidden tabs, so check the clock on return.
    const onVisible = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastActivity >= timeoutMs) {
        lock()
      }
    }

    arm()
    ACTIVITY_EVENTS.forEach(e => window.addEventListener(e, onActivity, { passive: true }))
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      clearTimeout(timer)
      ACTIVITY_EVENTS.forEach(e => window.removeEventListener(e, onActivity))
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [timeoutMs])
}
