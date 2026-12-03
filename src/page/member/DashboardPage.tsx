import {
  ActivityPanel,
  CalendarPanel,
  OverduePanel,
  ProjectTimelinePanel,
  StatusPanel,
  SummaryStats,
} from '../../components/dashboard/DashboardWidgets'
import { ErrorNote, LoadingBlock } from '../../components/Feedback'
import { StatCard } from '../../components/StatCard'
import { dashboardApi } from '../../features'
import { useAuth } from '../../hooks/useAuth'
import { useLoader } from '../../hooks/useLoader'

// GET /api/dashboard/member — only the projects this person owns.
export default function MemberDashboardPage() {
  const { user } = useAuth()
  const { data, error, loading, retry } = useLoader(dashboardApi.member)
  const firstName = user?.name.split(' ')[0] ?? ''

  return (
    <>
      <div className="page__head">
        <div>
          <h1>Welcome back, {firstName}</h1>
          <p className="muted">Here is what is happening across the projects you own.</p>
        </div>
      </div>

      {error && <ErrorNote message={error} onRetry={retry} />}
      {loading && <LoadingBlock label="Loading your dashboard…" />}

      {data && (
        <>
          <SummaryStats
            data={data}
            extra={<StatCard label="My projects" value={data.projectsTotal} icon="folder" foot={`${data.progress.filter((p) => p.total > 0 && p.done === p.total).length} fully done`} />}
          />
          <div className="dash-row dash-row--main">
            <ActivityPanel data={data} />
            <CalendarPanel data={data} role="MEMBER" />
          </div>
          <div className="dash-row dash-row--three">
            <StatusPanel data={data} />
            <OverduePanel data={data} role="MEMBER" />
            <ProjectTimelinePanel data={data} role="MEMBER" />
          </div>
        </>
      )}
    </>
  )
}
