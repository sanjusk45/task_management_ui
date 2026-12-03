import { Navigate, Outlet } from 'react-router-dom'
import { LoadingBlock } from '../components/Feedback'
import { useAuth } from '../hooks/useAuth'
import { homePath } from '../utils/roles'
import type { Role } from '../types'

function Checking() {
  return (
    <div className="auth">
      <LoadingBlock label="Checking your session…" />
    </div>
  )
}

// Only signed-in people with the right role may pass. Everyone else is redirected.
export function RequireRole({ role }: { role: Role }) {
  const { user, checking } = useAuth()
  if (checking) return <Checking />
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={homePath(user.role)} replace />
  return <Outlet />
}

// Login and signup are not shown to people who are already signed in.
export function PublicOnly() {
  const { user, checking } = useAuth()
  if (checking) return <Checking />
  if (user) return <Navigate to={homePath(user.role)} replace />
  return <Outlet />
}

export function HomeRedirect() {
  const { user, checking } = useAuth()
  if (checking) return <Checking />
  return <Navigate to={user ? homePath(user.role) : '/login'} replace />
}
