import type { Role } from '@/types'

export const basePath = (role: Role) => (role === 'ADMIN' ? '/admin' : '/member')
export const homePath = (role: Role) => `${basePath(role)}/dashboard`

// Where to go after signing in: back to the page the person was on (if their role may see it), else home.
export const afterLoginPath = (role: Role, from?: string) =>
  from && from.startsWith(`${basePath(role)}/`) ? from : homePath(role)
