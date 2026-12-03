import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingBlock } from '@/components'
import { useAuth } from '@/hooks'
import type { Role } from '@/types'
import { afterLoginPath, homePath } from '@/utils'

function Checking() {
  return (
    <div className="auth">
      <LoadingBlock label="Checking your session…" />
    </div>
  )
}

// Only signed-in people with the right role may pass. Everyone else is redirected.
// The page they were on is passed to the login page, so they come back to it after signing in.
export function RequireRole({ role }: { role: Role }) {
  const { user, checking } = useAuth()
  const location = useLocation()
  if (checking) return <Checking />
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (user.role !== role) return <Navigate to={homePath(user.role)} replace />
  return <Outlet />
}

// Login and signup are not shown to people who are already signed in.
export function PublicOnly() {
  const { user, checking } = useAuth()
  const location = useLocation()
  if (checking) return <Checking />
  if (user) return <Navigate to={afterLoginPath(user.role, (location.state as { from?: string } | null)?.from)} replace />
  return <Outlet />
}

export function HomeRedirect() {
  const { user, checking } = useAuth()
  if (checking) return <Checking />
  return <Navigate to={user ? homePath(user.role) : '/login'} replace />
}
