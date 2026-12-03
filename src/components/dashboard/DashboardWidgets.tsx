import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AreaChart } from '../AreaChart'
import { Badge } from '../Badge'
import { DonutChart } from '../DonutChart'
import { EmptyState } from '../Feedback'
import { Icon } from '../Icon'
import { ProgressBar } from '../ProgressBar'
import { StatCard } from '../StatCard'
import { dueInfo, formatDate } from '../../utils/format'
import { basePath } from '../../utils/roles'
import type { Role } from '../../types'
import type { DashboardTask, MemberDashboard } from '../../types/dashboard'

const projectUrl = (role: Role, id: number) => `${basePath(role)}/projects/${id}`
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const pct = (part: number, whole: number) => (whole === 0 ? 0 : Math.round((part / whole) * 100))

export function Panel({ title, action, children, className = '' }: { title: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`panel ${className}`}>
      <div className="panel__head">
        <h2><span className="panel__grip"><Icon name="grip" size={16} /></span>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  )
}

export function SummaryStats({ data, extra, className = '' }: { data: MemberDashboard; extra?: ReactNode; className?: string }) {
  const s = data.summary
  const created = data.trend.map((d) => d.created)
  const completed = data.trend.map((d) => d.completed)
  const createdWeek = sum(created.slice(-7))
  const completedWeek = sum(completed.slice(-7))
  return (
    <section className={`stats ${className}`} aria-label="Summary">
      <StatCard label="Total tasks" value={s.total} icon="tasks" trend={created} foot={`+${createdWeek} added this week`} footTone={createdWeek ? 'up' : undefined} />
      <StatCard label="Completed" value={s.completed} icon="check" tone="success" trend={completed} foot={`${pct(s.completed, s.total)}% done · +${completedWeek} this week`} footTone={completedWeek ? 'up' : undefined} />
      <StatCard label="Pending" value={s.pending} icon="clock" tone="warn" foot={`${s.byStatus.IN_PROGRESS} in progress · ${s.byStatus.TODO} to do`} />
      <StatCard
        label="Overdue"
        value={s.overdue}
        icon="alert"
        tone="danger"
        foot={s.overdue ? `${pct(s.overdue, s.pending)}% of open tasks` : 'Everything on track'}
        footTone={s.overdue ? 'down' : 'up'}
      />
      {extra}
    </section>
  )
}

export function ActivityPanel({ data }: { data: MemberDashboard }) {
  const labels = data.trend.map((d) => new Date(`${d.date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }))
  return (
    <Panel title="Task activity" action={<span className="date-chip"><Icon name="calendar" size={14} />Last 14 days</span>}>
      <AreaChart
        labels={labels}
        series={[
          { label: 'Created', color: '#6246ea', values: data.trend.map((d) => d.created) },
          { label: 'Completed', color: '#22a06b', values: data.trend.map((d) => d.completed) },
        ]}
      />
    </Panel>
  )
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const localKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

// This week (Mon–Sun) with dots on days that have a deadline, then the next deadlines.
export function CalendarPanel({ data, role }: { data: MemberDashboard; role: Role }) {
  const [today] = useState(() => new Date())
  const monday = new Date(today)
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7))
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    return d
  })
  const events: DashboardTask[] = [...data.overdueTasks, ...data.upcoming].slice(0, 5)
  const dueDays = new Set(events.map((t) => localKey(new Date(t.due_date as string))))

  return (
    <Panel title="Calendar & deadlines" action={<span className="date-chip">{today.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</span>}>
      <div className="week" aria-label="This week">
        {DAY_NAMES.map((n) => <span key={n} className="week__name">{n}</span>)}
        {days.map((d) => {
          const isToday = localKey(d) === localKey(today)
          return (
            <span key={d.toISOString()} className={`week__day${isToday ? ' is-today' : ''}${dueDays.has(localKey(d)) ? ' has-due' : ''}`} aria-current={isToday ? 'date' : undefined}>
              {d.getDate()}
            </span>
          )
        })}
      </div>
      {events.length === 0 ? (
        <EmptyState title="No deadlines">Open tasks with a due date show up here.</EmptyState>
      ) : (
        <ul className="events">
          {events.map((t) => {
            const due = dueInfo(t.due_date as string)
            return (
              <li key={t.id}>
                <span className={`events__bar events__bar--${due.tone}`} />
                <div>
                  <p className="events__title">{t.title}</p>
                  <p className="events__meta">
                    <Link className="project-link" to={projectUrl(role, t.project_id)}>{t.project_name}</Link> · {due.label}
                  </p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Panel>
  )
}

export function StatusPanel({ data }: { data: MemberDashboard }) {
  const b = data.summary.byStatus
  return (
    <Panel title="Tasks by status">
      <DonutChart
        centerLabel="tasks"
        slices={[
          { label: 'To Do', value: b.TODO, color: '#8a93ab' },
          { label: 'In Progress', value: b.IN_PROGRESS, color: '#6246ea' },
          { label: 'Done', value: b.DONE, color: '#22a06b' },
        ]}
      />
    </Panel>
  )
}

export function OverduePanel({ data, role }: { data: MemberDashboard; role: Role }) {
  return (
    <Panel title="Overdue tasks" action={data.summary.overdue > 0 ? <Badge tone="danger">{data.summary.overdue} overdue</Badge> : undefined}>
      {data.overdueTasks.length === 0 ? (
        <EmptyState title="All clear">Nothing is overdue.</EmptyState>
      ) : (
        <ul className="deadlines">
          {data.overdueTasks.map((t) => (
            <li key={t.id}>
              <div>
                <p className="deadlines__title">{t.title}</p>
                <p className="muted deadlines__meta">
                  <Link className="project-link" to={projectUrl(role, t.project_id)}>{t.project_name}</Link> · {formatDate(t.due_date as string)}
                </p>
              </div>
              <Badge tone={dueInfo(t.due_date as string).tone}>{dueInfo(t.due_date as string).label}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}

// Gantt-style rows: one bar per recent project, filled by the share of done tasks.
export function ProjectTimelinePanel({ data, role }: { data: MemberDashboard; role: Role }) {
  return (
    <Panel title="Project progress" action={<Link className="btn btn--small" to={`${basePath(role)}/projects`}>All projects</Link>}>
      {data.progress.length === 0 ? (
        <EmptyState title="No projects yet">Create a project to see its progress here.</EmptyState>
      ) : (
        <ul className="timeline">
          {data.progress.map((p) => (
            <li key={p.project_id} className="timeline__row">
              <Link className="timeline__name project-link" to={projectUrl(role, p.project_id)} title={p.name}>{p.name}</Link>
              <ProgressBar value={pct(p.done, p.total)} label={`${p.name} progress`} />
              <span className="timeline__count">{p.done}/{p.total} · {pct(p.done, p.total)}%</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
