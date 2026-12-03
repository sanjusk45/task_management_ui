import { useEffect, useState } from 'react'
import { Badge } from '../../../components/Badge'
import { DonutChart } from '../../../components/DonutChart'
import { EmptyState, ErrorNote, LoadingBlock } from '../../../components/Feedback'
import { ProgressBar } from '../../../components/ProgressBar'
import { StatCard } from '../../../components/StatCard'
import { useApiError } from '../../../hooks/useApiError'
import { useAuth } from '../../../hooks/useAuth'
import { dueInfo, formatDate } from '../../../utils/format'
import { loadDashboard } from '../api/dashboardApi'
import type { DashboardData } from '../types'
import type { Role } from '../../../types'

type Result = { attempt: number; data?: DashboardData; error?: string }

export function DashboardView({ role }: { role: Role }) {
  const isAdmin = role === 'ADMIN'
  const { user } = useAuth()
  const handleError = useApiError()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<Result | null>(null)

  useEffect(() => {
    let active = true
    loadDashboard()
      .then((data) => active && setResult({ attempt, data }))
      .catch((err) => active && setResult({ attempt, error: handleError(err) }))
    return () => {
      active = false
    }
  }, [attempt, handleError])

  const current = result?.attempt === attempt ? result : null
  const data = current?.data
  const firstName = user?.name.split(' ')[0] ?? ''

  return (
    <>
      <div className="page__head">
        <div>
          <h1>{isAdmin ? 'Organization overview' : `Welcome back, ${firstName}`}</h1>
          <p className="muted">
            {isAdmin ? 'Tasks across every project and member.' : 'Tasks across the projects you own.'}
          </p>
        </div>
      </div>

      {current?.error && <ErrorNote message={current.error} onRetry={() => setAttempt((n) => n + 1)} />}
      {!current && <LoadingBlock label="Loading dashboard…" />}

      {data && (
        <>
          <section className="stats" aria-label="Summary">
            <StatCard label="Total tasks" value={data.summary.total} icon="tasks" />
            <StatCard label="Completed" value={data.summary.completed} icon="check" tone="success" />
            <StatCard label="Pending" value={data.summary.pending} icon="clock" tone="warn" />
            <StatCard label="Overdue" value={data.summary.overdue} icon="alert" tone="danger" />
            <StatCard label={isAdmin ? 'All projects' : 'My projects'} value={data.projectsTotal} icon="folder" />
          </section>

          <div className="dash-grid">
            <section className="panel" aria-labelledby="status-title">
              <h2 id="status-title">Tasks by status</h2>
              <DonutChart
                centerLabel="tasks"
                slices={[
                  { label: 'To Do', value: data.summary.byStatus.TODO, color: '#66789c' },
                  { label: 'In Progress', value: data.summary.byStatus.IN_PROGRESS, color: '#b87408' },
                  { label: 'Done', value: data.summary.byStatus.DONE, color: '#258a5c' },
                ]}
              />
            </section>

            <section className="panel" aria-labelledby="deadline-title">
              <h2 id="deadline-title">Upcoming deadlines</h2>
              {data.upcoming.length === 0 ? (
                <EmptyState title="Nothing due">Every task with a due date is done.</EmptyState>
              ) : (
                <ul className="deadlines">
                  {data.upcoming.map((t) => {
                    const due = dueInfo(t.due_date as string)
                    return (
                      <li key={t.id}>
                        <div>
                          <p className="deadlines__title">{t.title}</p>
                          <p className="muted deadlines__meta">{t.project_name} · {formatDate(t.due_date as string)}</p>
                        </div>
                        <Badge tone={due.tone}>{due.label}</Badge>
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          </div>

          <section className="panel" aria-labelledby="progress-title">
            <h2 id="progress-title">Project progress</h2>
            {data.progress.length === 0 ? (
              <EmptyState title="No projects yet">Create a project to see its progress here.</EmptyState>
            ) : (
              <ul className="progress-list">
                {data.progress.map((p) => {
                  const pct = p.total === 0 ? 0 : (p.done / p.total) * 100
                  return (
                    <li key={p.project_id}>
                      <div className="progress-list__row">
                        <span>{p.name}</span>
                        <span className="muted">{p.done} of {p.total} done</span>
                      </div>
                      <ProgressBar value={pct} label={`${p.name} progress`} />
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        </>
      )}
    </>
  )
}
