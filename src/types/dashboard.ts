import type { Role } from './common'
import type { DashboardSummary, Task } from './task'

export interface DashboardTask extends Task {
  project_name: string
}

export interface ProjectProgress {
  project_id: number
  name: string
  total: number
  done: number
}

export interface TrendPoint {
  date: string
  created: number
  completed: number
}

// GET /api/dashboard/member
export interface MemberDashboard {
  summary: DashboardSummary
  projectsTotal: number
  overdueTasks: DashboardTask[]
  upcoming: DashboardTask[]
  progress: ProjectProgress[]
  trend: TrendPoint[]
}

export interface MemberStat {
  id: number
  name: string
  email: string
  role: Role
  created_at: string
  projects: number
  tasks: number
  completed: number
  overdue: number
}

// GET /api/dashboard/admin
export interface AdminDashboard extends MemberDashboard {
  users: { total: number; admins: number; members: number }
  members: MemberStat[]
}
