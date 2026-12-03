import { MOCK_PASSWORD, mockProjects, mockTasks, mockUsers } from './data'
import type {
  AuthResponse,
  DashboardSummary,
  Paginated,
  Project,
  ProjectInput,
  Task,
  TaskFilters,
  TaskInput,
  User,
} from '../../types'

// In-memory copy of the backend. Same endpoints, same shapes, same status codes,
// so swapping to the real API later only changes the api/ files.

export class MockApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

const TOKEN_KEY = 'tms_token'
const LATENCY_MS = 300

const users: User[] = structuredClone(mockUsers)
const projects: Project[] = structuredClone(mockProjects)
const tasks: Task[] = structuredClone(mockTasks)
// email -> password. Seeded accounts share one password; signups store the one chosen.
const passwords = new Map<string, string>(mockUsers.map((u) => [u.email, MOCK_PASSWORD]))
let nextProjectId = Math.max(...projects.map((p) => p.id)) + 1
let nextTaskId = Math.max(...tasks.map((x) => x.id)) + 1

const wait = <T,>(value: T): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS))

const fail = (status: number, message: string): Promise<never> =>
  new Promise((_, reject) => setTimeout(() => reject(new MockApiError(status, message)), LATENCY_MS))

const currentUser = (): User | null => {
  const token = localStorage.getItem(TOKEN_KEY)
  const id = token?.startsWith('mock-token-') ? Number(token.slice('mock-token-'.length)) : NaN
  return users.find((u) => u.id === id) ?? null
}

const paginate = <T,>(items: T[], page = 1, limit = 10): Paginated<T> => ({
  data: items.slice((page - 1) * limit, page * limit),
  meta: { page, limit, total: items.length, totalPages: Math.max(1, Math.ceil(items.length / limit)) },
})

const visibleProjects = (user: User) =>
  user.role === 'ADMIN' ? projects : projects.filter((p) => p.owner_id === user.id)

const findProject = (user: User, id: number) => visibleProjects(user).find((p) => p.id === id)

const withOwner = (p: Project): Project => {
  const owner = users.find((u) => u.id === p.owner_id)
  return { ...p, owner: owner ? { id: owner.id, name: owner.name } : undefined }
}

// ---- Auth ----
export const mockAuth = {
  async signup(input: { name: string; email: string; password: string }): Promise<AuthResponse> {
    const email = input.email.trim().toLowerCase()
    if (users.some((u) => u.email === email)) return fail(409, 'Email already registered')
    const user: User = {
      id: Math.max(...users.map((u) => u.id)) + 1,
      name: input.name.trim(),
      email,
      role: 'MEMBER',
      created_at: new Date().toISOString(),
    }
    users.push(user)
    passwords.set(email, input.password)
    const token = `mock-token-${user.id}`
    localStorage.setItem(TOKEN_KEY, token)
    return wait({ user, token })
  },

  async login(input: { email: string; password: string }): Promise<AuthResponse> {
    const user = users.find((u) => u.email === input.email.trim().toLowerCase())
    if (!user || passwords.get(user.email) !== input.password) {
      return fail(401, 'Invalid email or password')
    }
    const token = `mock-token-${user.id}`
    localStorage.setItem(TOKEN_KEY, token)
    return wait({ user, token })
  },

  async me(): Promise<{ user: User }> {
    const user = currentUser()
    return user ? wait({ user }) : fail(401, 'Invalid token')
  },

  hasSession(): boolean {
    return currentUser() !== null
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY)
  },
}

// ---- Projects ----
export const mockProjectApi = {
  async list(params: { page?: number; limit?: number; search?: string } = {}): Promise<Paginated<Project>> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    const q = params.search?.trim().toLowerCase()
    const items = visibleProjects(user)
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .map((p) => ({ ...withOwner(p), _count: { tasks: tasks.filter((x) => x.project_id === p.id).length } }))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
    return wait(paginate(items, params.page, params.limit))
  },

  async get(id: number): Promise<Project> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    const project = findProject(user, id)
    return project ? wait(withOwner(project)) : fail(404, 'Project not found')
  },

  async create(input: ProjectInput): Promise<Project> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    const project: Project = {
      id: nextProjectId++,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      owner_id: user.id,
      created_at: new Date().toISOString(),
    }
    projects.push(project)
    return wait({ ...project })
  },

  async update(id: number, input: Partial<ProjectInput>): Promise<Project> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    const project = findProject(user, id)
    if (!project) return fail(404, 'Project not found')
    if (input.name !== undefined) project.name = input.name.trim()
    if (input.description !== undefined) project.description = input.description?.trim() || null
    return wait({ ...project })
  },

  async remove(id: number): Promise<void> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    const project = findProject(user, id)
    if (!project) return fail(404, 'Project not found')
    projects.splice(projects.indexOf(project), 1)
    for (let i = tasks.length - 1; i >= 0; i--) if (tasks[i].project_id === id) tasks.splice(i, 1)
    return wait(undefined)
  },
}

// ---- Tasks ----
export const mockTaskApi = {
  async list(projectId: number, f: TaskFilters = {}): Promise<Paginated<Task>> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    if (!findProject(user, projectId)) return fail(404, 'Project not found')
    const q = f.search?.trim().toLowerCase()
    const items = tasks
      .filter((x) => x.project_id === projectId)
      .filter((x) => !f.status || x.status === f.status)
      .filter((x) => !f.priority || x.priority === f.priority)
      .filter((x) => !f.due_from || (x.due_date !== null && x.due_date >= f.due_from))
      .filter((x) => !f.due_to || (x.due_date !== null && x.due_date <= f.due_to))
      .filter((x) => !q || x.title.toLowerCase().includes(q))
      .sort((a, b) => b.id - a.id)
    return wait(paginate(items, f.page, f.limit))
  },

  async get(projectId: number, taskId: number): Promise<Task> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    if (!findProject(user, projectId)) return fail(404, 'Project not found')
    const task = tasks.find((x) => x.id === taskId && x.project_id === projectId)
    return task ? wait({ ...task }) : fail(404, 'Task not found')
  },

  async create(projectId: number, input: TaskInput): Promise<Task> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    if (!findProject(user, projectId)) return fail(404, 'Project not found')
    const now = new Date().toISOString()
    const task: Task = {
      id: nextTaskId++,
      project_id: projectId,
      title: input.title.trim(),
      description: input.description?.trim() || null,
      status: input.status ?? 'TODO',
      priority: input.priority ?? 'MEDIUM',
      due_date: input.due_date ? new Date(input.due_date).toISOString() : null,
      assigned_to: input.assigned_to ?? null,
      created_at: now,
      updated_at: now,
    }
    tasks.push(task)
    return wait({ ...task })
  },

  async update(projectId: number, taskId: number, input: Partial<TaskInput>): Promise<Task> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    if (!findProject(user, projectId)) return fail(404, 'Project not found')
    const task = tasks.find((x) => x.id === taskId && x.project_id === projectId)
    if (!task) return fail(404, 'Task not found')
    if (input.title !== undefined) task.title = input.title.trim()
    if (input.description !== undefined) task.description = input.description?.trim() || null
    if (input.status !== undefined) task.status = input.status
    if (input.priority !== undefined) task.priority = input.priority
    if (input.due_date !== undefined) task.due_date = input.due_date ? new Date(input.due_date).toISOString() : null
    if (input.assigned_to !== undefined) task.assigned_to = input.assigned_to
    task.updated_at = new Date().toISOString()
    return wait({ ...task })
  },

  async remove(projectId: number, taskId: number): Promise<void> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    if (!findProject(user, projectId)) return fail(404, 'Project not found')
    const index = tasks.findIndex((x) => x.id === taskId && x.project_id === projectId)
    if (index === -1) return fail(404, 'Task not found')
    tasks.splice(index, 1)
    return wait(undefined)
  },
}

// ---- Dashboard ----
export const mockDashboardApi = {
  async summary(): Promise<DashboardSummary> {
    const user = currentUser()
    if (!user) return fail(401, 'Invalid token')
    const ids = new Set(visibleProjects(user).map((p) => p.id))
    const mine = tasks.filter((x) => ids.has(x.project_id))
    const byStatus = { TODO: 0, IN_PROGRESS: 0, DONE: 0 }
    for (const x of mine) byStatus[x.status] += 1
    const now = new Date().toISOString()
    const overdue = mine.filter((x) => x.status !== 'DONE' && x.due_date !== null && x.due_date < now).length
    return wait({
      total: mine.length,
      completed: byStatus.DONE,
      pending: mine.length - byStatus.DONE,
      overdue,
      byStatus,
    })
  },
}
