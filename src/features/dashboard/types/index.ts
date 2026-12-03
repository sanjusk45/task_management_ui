import type { DashboardSummary, Task } from '../../../types'

export interface UpcomingTask extends Task {
  project_name: string
}

export interface ProjectProgress {
  project_id: number
  name: string
  total: number
  done: number
}

export interface DashboardData {
  summary: DashboardSummary
  projectsTotal: number
  upcoming: UpcomingTask[]
  progress: ProjectProgress[]
}
