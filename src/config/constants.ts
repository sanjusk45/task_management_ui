import type { Priority, TaskStatus } from '../types'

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

export const API_URL: string = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api'
