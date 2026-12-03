import { Badge, type BadgeTone } from './Badge'
import { PRIORITY_LABELS, STATUS_LABELS } from '../config/constants'
import { dueInfo } from '../utils/format'
import type { Priority, Task, TaskStatus } from '../types'

const statusTone: Record<TaskStatus, BadgeTone> = { TODO: 'neutral', IN_PROGRESS: 'info', DONE: 'success' }
const priorityTone: Record<Priority, BadgeTone> = { LOW: 'neutral', MEDIUM: 'warn', HIGH: 'danger' }

export const StatusBadge = ({ status }: { status: TaskStatus }) => <Badge tone={statusTone[status]}>{STATUS_LABELS[status]}</Badge>

export const PriorityBadge = ({ priority }: { priority: Priority }) => (
  <Badge tone={priorityTone[priority]}>{PRIORITY_LABELS[priority]}</Badge>
)

// Done tasks are never "overdue": show a neutral date instead.
export function DueBadge({ task }: { task: Task }) {
  if (!task.due_date) return <span className="muted">No due date</span>
  if (task.status === 'DONE') {
    return <Badge tone="neutral">{new Date(task.due_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</Badge>
  }
  const due = dueInfo(task.due_date)
  return <Badge tone={due.tone}>{due.label}</Badge>
}
