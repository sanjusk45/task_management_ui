import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi } from '../features'
import { AuthContext, type AuthContextValue } from './authContext'
import type { User } from '../types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [checking, setChecking] = useState(() => authApi.hasSession())

  // Restore the saved session once on first load.
  useEffect(() => {
    if (!checking) return
    let active = true
    authApi
      .me()
      .then((res) => active && setUser(res.user))
      .catch(() => active && authApi.logout())
      .finally(() => active && setChecking(false))
    return () => {
      active = false
    }
  }, [checking])

  const login = useCallback(async (email: string, password: string, remember = true) => {
    const res = await authApi.login({ email, password }, remember)
    setUser(res.user)
    return res.user
  }, [])

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const res = await authApi.signup({ name, email, password })
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(() => {
    authApi.logout()
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, checking, login, signup, logout }),
    [user, checking, login, signup, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
