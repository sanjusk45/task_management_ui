import { createContext } from 'react'
import type { User } from '../types'

export interface AuthContextValue {
  user: User | null
  /** true while the saved session is being checked on first load */
  checking: boolean
  /** remember = keep the session after the browser closes */
  login: (email: string, password: string, remember?: boolean) => Promise<User>
  signup: (name: string, email: string, password: string) => Promise<User>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
