// Two separate endpoints: members see their own projects, admins see the whole organization.
import { api } from '@/lib'
import type { AdminDashboard, MemberDashboard } from '@/types'

export const dashboardApi = {
  member: () => api.get<MemberDashboard>('/dashboard/member'),
  admin: () => api.get<AdminDashboard>('/dashboard/admin'),
}
