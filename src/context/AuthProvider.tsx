import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '@/features'
import type { User } from '@/types'
import { errorStatus } from '@/utils'
import { AuthContext, type AuthContextValue } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(() => authApi.hasSession())
  const [sessionExpired, setSessionExpired] = useState(false)

  const logout = useCallback((options?: { expired?: boolean }) => {
    authApi.logout()
    setUser(null)
    setSessionExpired(Boolean(options?.expired))
  }, [])

  // Restore the saved session once on first load.
  useEffect(() => {
    if (!checking) return
    let active = true
    authApi
      .me()
      .then((res) => active && setUser(res.user))
      .catch((err) => active && logout({ expired: errorStatus(err) === 401 }))
      .finally(() => active && setChecking(false))
    return () => {
      active = false
    }
  }, [checking, logout])

  // Log out the moment the token expires, even if no request is made.
  useEffect(() => {
    if (!user) return
    const expiresAt = authApi.expiresAt()
    if (expiresAt === null) return
    const ms = Math.max(0, expiresAt - Date.now())
    // setTimeout cannot wait longer than ~24.8 days; longer tokens are caught by the 401 check instead.
    if (ms > 2 ** 31 - 1) return
    const id = setTimeout(() => logout({ expired: true }), ms)
    return () => clearTimeout(id)
  }, [user, logout])

  const login = useCallback(async (email: string, password: string, remember = true) => {
    const res = await authApi.login({ email, password }, remember)
    setSessionExpired(false)
    setUser(res.user)
    return res.user
  }, [])

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const res = await authApi.signup({ name, email, password })
    setSessionExpired(false)
    setUser(res.user)
    return res.user
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, checking, login, signup, logout, sessionExpired }),
    [user, checking, login, signup, logout, sessionExpired],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
