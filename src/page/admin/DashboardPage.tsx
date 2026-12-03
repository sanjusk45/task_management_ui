import { Avatar } from '../../components/Avatar'
import { Badge } from '../../components/Badge'
import {
  ActivityPanel,
  CalendarPanel,
  OverduePanel,
  Panel,
  ProjectTimelinePanel,
  StatusPanel,
  SummaryStats,
} from '../../components/dashboard/DashboardWidgets'
import { ErrorNote, LoadingBlock } from '../../components/Feedback'
import { ProgressBar } from '../../components/ProgressBar'
import { StatCard } from '../../components/StatCard'
import { dashboardApi } from '../../features'
import { useLoader } from '../../hooks/useLoader'
import type { MemberStat } from '../../types/dashboard'

function TeamWorkload({ members }: { members: MemberStat[] }) {
  return (
    <Panel title="Team workload" className="table-panel">
      <div className="table-scroll">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Person</th>
              <th scope="col">Role</th>
              <th scope="col">Projects</th>
              <th scope="col">Done / tasks</th>
              <th scope="col">Completion</th>
              <th scope="col">Overdue</th>
            </tr>
          </thead>
          <tbody>
            {members.map((m) => {
              const pct = m.tasks === 0 ? 0 : (m.completed / m.tasks) * 100
              return (
                <tr key={m.id}>
                  <td>
                    <div className="cell-owner">
                      <Avatar name={m.name} id={m.id} size="sm" />
                      <span>{m.name}<small>{m.email}</small></span>
                    </div>
                  </td>
                  <td><span className={`role-chip${m.role === 'ADMIN' ? ' role-chip--admin' : ''}`}>{m.role === 'ADMIN' ? 'Admin' : 'Member'}</span></td>
                  <td className="num">{m.projects}</td>
                  <td className="num">{m.completed} / {m.tasks}</td>
                  <td style={{ minWidth: '10rem' }}><ProgressBar value={pct} label={`${m.name} completion`} /></td>
                  <td>{m.overdue > 0 ? <Badge tone="danger">{m.overdue}</Badge> : <span className="muted">0</span>}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  )
}

// GET /api/dashboard/admin — the whole organization, plus each person's workload.
export default function AdminDashboardPage() {
  const { data, error, loading, retry } = useLoader(dashboardApi.admin)

  return (
    <>
      <div className="page__head">
        <div>
          <h1>Organization overview</h1>
          <p className="muted">Tasks, projects and people across the whole organization.</p>
        </div>
      </div>

      {error && <ErrorNote message={error} onRetry={retry} />}
      {loading && <LoadingBlock label="Loading organization dashboard…" />}

      {data && (
        <>
          <SummaryStats
            data={data}
            className="stats--6"
            extra={
              <>
                <StatCard label="All projects" value={data.projectsTotal} icon="folder" foot="Across every owner" />
                <StatCard label="Users" value={data.users.total} icon="users" foot={`${data.users.admins} admin · ${data.users.members} members`} />
              </>
            }
          />
          <div className="dash-row dash-row--main">
            <ActivityPanel data={data} />
            <CalendarPanel data={data} role="ADMIN" />
          </div>
          <TeamWorkload members={data.members} />
          <div className="dash-row dash-row--three">
            <StatusPanel data={data} />
            <OverduePanel data={data} role="ADMIN" />
            <ProjectTimelinePanel data={data} role="ADMIN" />
          </div>
        </>
      )}
    </>
  )
}
