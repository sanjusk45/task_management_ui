// Same shape the backend returns (snake_case, no password_hash)
import type { Role } from './common'

export interface User {
  id: number
  name: string
  email: string
  role: Role
  created_at: string
}

export interface AuthResponse {
  user: User
  token: string
}
