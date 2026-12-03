export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')

export const projectCode = (id: number) => `PRJ-${String(id).padStart(3, '0')}`

const DAY = 24 * 60 * 60 * 1000

export interface DueInfo {
  label: string
  tone: 'danger' | 'warn' | 'neutral'
}

// Compares calendar days, so "today" does not flip to "overdue" in the afternoon.
export function dueInfo(iso: string): DueInfo {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const due = new Date(iso)
  due.setHours(0, 0, 0, 0)
  const days = Math.round((due.getTime() - start.getTime()) / DAY)
  if (days < 0) return { label: `Overdue by ${-days} ${days === -1 ? 'day' : 'days'}`, tone: 'danger' }
  if (days === 0) return { label: 'Due today', tone: 'warn' }
  if (days === 1) return { label: 'Due tomorrow', tone: 'warn' }
  return { label: `Due in ${days} days`, tone: days <= 3 ? 'warn' : 'neutral' }
}
