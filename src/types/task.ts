import type { Priority, TaskStatus } from './common'

export interface Task {
  id: number
  project_id: number
  title: string
  description: string | null
  status: TaskStatus
  priority: Priority
  due_date: string | null
  assigned_to: number | null
  created_at: string
  updated_at: string
  /** Only on GET /tasks (tasks across projects). */
  project?: { id: number; name: string }
}

export interface TaskInput {
  title: string
  description?: string | null
  status?: TaskStatus
  priority?: Priority
  due_date?: string | null
  assigned_to?: number | null
}

export interface TaskFilters {
  project_id?: number
  status?: TaskStatus
  priority?: Priority
  due_from?: string
  due_to?: string
  search?: string
  page?: number
  limit?: number
}

export interface DashboardSummary {
  total: number
  completed: number
  pending: number
  overdue: number
  byStatus: Record<TaskStatus, number>
}
