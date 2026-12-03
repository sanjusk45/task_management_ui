import type { Role } from '../types'

export const basePath = (role: Role) => (role === 'ADMIN' ? '/admin' : '/member')
export const homePath = (role: Role) => `${basePath(role)}/dashboard`
