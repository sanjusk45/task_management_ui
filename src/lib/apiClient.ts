import axios, { AxiosError } from 'axios'
import { API_URL } from '@/config'

type FieldError = { field: string; message: string }

// Error thrown for any failed request. `status` lets the UI spot 401 (session expired).
export class ApiError extends Error {
  status: number
  details?: FieldError[]
  constructor(status: number, message: string, details?: FieldError[]) {
    super(message)
    this.status = status
    this.details = details
  }
}

const TOKEN_KEY = 'tms_token'

// "Keep me signed in" stores the token in localStorage; otherwise it lives only for this tab.
export const tokenStore = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY) ?? sessionStorage.getItem(TOKEN_KEY),
  set(token: string, remember = true) {
    this.clear()
    ;(remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token)
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TOKEN_KEY)
  },
  /** When the saved token expires (ms since epoch), read from the JWT's `exp`; null if unknown. */
  expiresAt(): number | null {
    const token = this.get()
    if (!token) return null
    try {
      const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
      const { exp } = JSON.parse(atob(payload)) as { exp?: number }
      return typeof exp === 'number' ? exp * 1000 : null
    } catch {
      return null
    }
  },
}

// One axios instance for the whole app. The base URL comes from .env (VITE_API_URL).
export const http = axios.create({
  baseURL: API_URL,
  headers: { Accept: 'application/json' },
  timeout: 15000,
})

// Request interceptor: attach the JWT to every call.
http.interceptors.request.use((config) => {
  const token = tokenStore.get()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response interceptor: turn every failure into an ApiError with the backend's message.
// The backend sends { error: { message, details: [{ field, message }] } }.
http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error?: { message?: string; details?: FieldError[] } }>) => {
    if (!error.response) {
      return Promise.reject(new ApiError(0, 'Cannot reach the server. Check that the API is running and try again.'))
    }
    const { status, data } = error.response
    const err = data?.error
    const detail = err?.details?.[0]
    const message = detail
      ? `${err?.message}: ${detail.field ? `${detail.field} – ` : ''}${detail.message}`
      : err?.message ?? `Request failed (${status})`
    return Promise.reject(new ApiError(status, message, err?.details))
  },
)

type Query = Record<string, string | number | undefined | null>

// Leave out empty filters so the URL only carries what is set.
const cleanQuery = (query?: Query) =>
  query ? Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '')) : undefined

export const api = {
  get: async <T>(path: string, query?: Query) => (await http.get<T>(path, { params: cleanQuery(query) })).data,
  post: async <T>(path: string, body?: unknown) => (await http.post<T>(path, body)).data,
  put: async <T>(path: string, body?: unknown) => (await http.put<T>(path, body)).data,
  delete: async (path: string) => {
    await http.delete(path)
  },
}
