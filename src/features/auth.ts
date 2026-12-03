import { api, tokenStore } from '@/lib'
import type { AuthResponse, User } from '@/types'

export const authApi = {
  async signup(input: { name: string; email: string; password: string }): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/signup', input)
    tokenStore.set(res.token)
    return res
  },
  // remember = keep the session after the browser closes
  async login(input: { email: string; password: string }, remember = true): Promise<AuthResponse> {
    const res = await api.post<AuthResponse>('/auth/login', input)
    tokenStore.set(res.token, remember)
    return res
  },
  me: () => api.get<{ user: User }>('/auth/me'),
  hasSession: () => tokenStore.get() !== null,
  expiresAt: () => tokenStore.expiresAt(),
  logout: () => tokenStore.clear(),
}
