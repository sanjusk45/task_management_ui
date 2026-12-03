import { api } from '../lib/apiClient'
import type { Paginated, Project, ProjectInput } from '../types'

export const projectApi = {
  list: (params: { page?: number; limit?: number; search?: string } = {}) =>
    api.get<Paginated<Project>>('/projects', params),
  get: (id: number) => api.get<Project>(`/projects/${id}`),
  create: (input: ProjectInput) => api.post<Project>('/projects', input),
  update: (id: number, input: Partial<ProjectInput>) => api.put<Project>(`/projects/${id}`, input),
  remove: (id: number) => api.delete(`/projects/${id}`),
}
