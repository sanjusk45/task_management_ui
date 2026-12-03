import { api } from '@/lib'
import type { Paginated, Task, TaskFilters, TaskInput } from '@/types'

const base = (projectId: number) => `/projects/${projectId}/tasks`

export const taskApi = {
  /** Tasks across every project the user can see (admins: all projects). */
  listAll: (f: TaskFilters = {}) => api.get<Paginated<Task>>('/tasks', { ...f }),
  list: (projectId: number, f: TaskFilters = {}) => api.get<Paginated<Task>>(base(projectId), { ...f }),
  get: (projectId: number, taskId: number) => api.get<Task>(`${base(projectId)}/${taskId}`),
  create: (projectId: number, input: TaskInput) => api.post<Task>(base(projectId), input),
  update: (projectId: number, taskId: number, input: Partial<TaskInput>) =>
    api.put<Task>(`${base(projectId)}/${taskId}`, input),
  remove: (projectId: number, taskId: number) => api.delete(`${base(projectId)}/${taskId}`),
}
