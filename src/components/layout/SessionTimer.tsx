import { useEffect, useState } from 'react'
import { tokenStore } from '@/lib'
import { Icon } from '../ui'

const WARN_MS = 5 * 60 * 1000 // turn amber in the last 5 minutes

// "05:32" or "23:59:12" (hours shown only when there are any).
function formatLeft(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`
}

// Live countdown to the end of the login session (the JWT's expiry time).
// When it reaches zero, AuthProvider logs out and the login page says the session expired.
export function SessionTimer() {
  const [expiresAt] = useState(() => tokenStore.expiresAt())
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (expiresAt === null) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [expiresAt])

  if (expiresAt === null) return null
  const left = expiresAt - now
  const endsAt = new Date(expiresAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

  return (
    <span
      className={`session-timer${left <= WARN_MS ? ' is-warn' : ''}`}
      title={`Your session ends on ${endsAt}. You will need to sign in again then.`}
      aria-label={`Session time left: ${formatLeft(left)}`}
    >
      <Icon name="clock" size={16} />
      <span>
        <span className="session-timer__time">{formatLeft(left)}</span>
        <small>Session left</small>
      </span>
    </span>
  )
}
