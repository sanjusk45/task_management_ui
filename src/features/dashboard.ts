import { api } from '../lib/apiClient'
import type { AdminDashboard, MemberDashboard } from '../types/dashboard'

// Two separate endpoints: members see their own projects, admins see the whole organization.
export const dashboardApi = {
  member: () => api.get<MemberDashboard>('/dashboard/member'),
  admin: () => api.get<AdminDashboard>('/dashboard/admin'),
}
