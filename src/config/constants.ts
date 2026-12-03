import type { Priority, TaskStatus } from '@/types'

export const STATUS_ORDER: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE']

export const STATUS_LABELS: Record<TaskStatus, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
}

export const PRIORITY_ORDER: Priority[] = ['LOW', 'MEDIUM', 'HIGH']

export const PRIORITY_LABELS: Record<Priority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
}

// Backend address comes only from .env (VITE_API_URL). See .env.example.
const apiUrl: string | undefined = import.meta.env.VITE_API_URL
if (!apiUrl) {
  throw new Error('VITE_API_URL is not set. Copy .env.example to .env and set the backend URL.')
}
export const API_URL: string = apiUrl
