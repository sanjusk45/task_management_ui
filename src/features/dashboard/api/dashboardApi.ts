import { mockDashboardApi } from '../../../testing/mocks'
import { projectApi } from '../../projects/api/projectApi'
import { taskApi } from '../../tasks/api/taskApi'
import type { DashboardData } from '../types'

const MAX_PROJECTS = 6

// Uses only endpoints the backend already has: dashboard summary, project list, task list.
export async function loadDashboard(): Promise<DashboardData> {
  const [summary, projects] = await Promise.all([
    mockDashboardApi.summary(),
    projectApi.list({ page: 1, limit: MAX_PROJECTS }),
  ])

  const taskPages = await Promise.all(projects.data.map((p) => taskApi.list(p.id, { page: 1, limit: 100 })))

  const progress = projects.data.map((p, i) => {
    const tasks = taskPages[i].data
    return { project_id: p.id, name: p.name, total: taskPages[i].meta.total, done: tasks.filter((t) => t.status === 'DONE').length }
  })

  const upcoming = projects.data
    .flatMap((p, i) => taskPages[i].data.map((t) => ({ ...t, project_name: p.name })))
    .filter((t) => t.status !== 'DONE' && t.due_date !== null)
    .sort((a, b) => (a.due_date as string).localeCompare(b.due_date as string))
    .slice(0, 6)

  return { summary, projectsTotal: projects.meta.total, upcoming, progress }
}
