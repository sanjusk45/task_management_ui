import { useCallback, useEffect, useState, type DragEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  EmptyState,
  ErrorNote,
  LoadingBlock,
  Icon,
  Modal,
  Pagination,
  DueBadge,
  PriorityBadge,
  StatusBadge,
} from '@/components'
import { PRIORITY_LABELS, PRIORITY_ORDER, STATUS_LABELS, STATUS_ORDER } from '@/config'
import { projectApi, taskApi } from '@/features'
import { useApiError, useAuth, useDebouncedValue } from '@/hooks'
import type { Paginated, Priority, Project, Task, TaskStatus } from '@/types'
import { basePath } from '@/utils'
import { TaskForm } from './TaskForm'

type ViewMode = 'list' | 'board'
type Result = { key: string; data?: Paginated<Task>; error?: string }

// Two modes:
//  - /projects/:projectId  → the tasks of one project
//  - /tasks                → every task across the user's projects (admins: all projects)
export default function TasksPage() {
  const { projectId: rawId } = useParams()
  const allMode = rawId === undefined
  const projectId = Number(rawId)
  const { user } = useAuth()
  const handleError = useApiError()

  const [project, setProject] = useState<Project | null>(null)
  const [projectError, setProjectError] = useState('')
  // All-tasks mode: projects for the filter and for the form's project picker.
  const [projects, setProjects] = useState<Project[]>([])
  const [projectFilter, setProjectFilter] = useState('')

  const [view, setView] = useState<ViewMode>('board')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<TaskStatus | ''>('')
  const [priority, setPriority] = useState<Priority | ''>('')
  const [dueFrom, setDueFrom] = useState('')
  const [dueTo, setDueTo] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(20)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState<Result | null>(null)

  const [formFor, setFormFor] = useState<{ task?: Task; status?: TaskStatus } | null>(null)
  const [deleting, setDeleting] = useState<Task | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const [moveError, setMoveError] = useState('')
  const [dragId, setDragId] = useState<number | null>(null)
  const [overCol, setOverCol] = useState<TaskStatus | null>(null)

  const debouncedSearch = useDebouncedValue(search)
  const invalidRange = Boolean(dueFrom && dueTo && dueFrom > dueTo)
  const key = [rawId ?? 'all', projectFilter, page, limit, debouncedSearch, status, priority, dueFrom, dueTo, reloadKey].join('|')

  useEffect(() => {
    let active = true
    if (allMode) {
      projectApi
        .list({ limit: 100 })
        .then((res) => active && setProjects(res.data))
        .catch((err) => active && setProjectError(handleError(err)))
    } else {
      projectApi
        .get(projectId)
        .then((p) => active && setProject(p))
        .catch((err) => active && setProjectError(handleError(err)))
    }
    return () => {
      active = false
    }
  }, [allMode, projectId, handleError])

  useEffect(() => {
    if (invalidRange) return
    let active = true
    const filters = {
      page,
      limit,
      search: debouncedSearch || undefined,
      status: status || undefined,
      priority: priority || undefined,
      due_from: dueFrom || undefined,
      // Include the whole end day.
      due_to: dueTo ? `${dueTo}T23:59:59.999Z` : undefined,
    }
    const request = allMode
      ? taskApi.listAll({ ...filters, project_id: projectFilter ? Number(projectFilter) : undefined })
      : taskApi.list(projectId, filters)
    request
      .then((data) => active && setResult({ key, data }))
      .catch((err) => active && setResult({ key, error: handleError(err) }))
    return () => {
      active = false
    }
  }, [key, allMode, projectId, projectFilter, page, limit, debouncedSearch, status, priority, dueFrom, dueTo, invalidRange, handleError])

  const reload = useCallback(() => setReloadKey((n) => n + 1), [])
  const resetPage = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1) }

  const loading = result?.key !== key
  const error = result?.key === key ? result.error : undefined
  const data = result?.data
  const tasks = data?.data ?? []
  const filtered = Boolean(projectFilter || debouncedSearch || status || priority || dueFrom || dueTo)

  function clearFilters() {
    setProjectFilter(''); setSearch(''); setStatus(''); setPriority(''); setDueFrom(''); setDueTo(''); setPage(1)
  }

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    setDeleteError('')
    try {
      await taskApi.remove(deleting.project_id, deleting.id)
      if (tasks.length === 1 && page > 1) setPage(page - 1)
      setDeleting(null)
      reload()
    } catch (err) {
      setDeleteError(handleError(err))
    } finally {
      setDeleteBusy(false)
    }
  }

  // Drag-and-drop on the board: move the card at once, then save; put it back if saving fails.
  async function moveTask(task: Task, to: TaskStatus) {
    if (task.status === to || !data) return
    setMoveError('')
    const patch = (s: TaskStatus) =>
      setResult((r) => (r?.data ? { ...r, data: { ...r.data, data: r.data.data.map((t) => (t.id === task.id ? { ...t, status: s } : t)) } } : r))
    patch(to)
    try {
      await taskApi.update(task.project_id, task.id, { status: to })
      if (status) reload() // a status filter is active: the card may no longer belong here
    } catch (err) {
      patch(task.status)
      setMoveError(handleError(err))
    }
  }

  const onDrop = (to: TaskStatus) => (e: DragEvent) => {
    e.preventDefault()
    setOverCol(null)
    const task = tasks.find((t) => t.id === Number(e.dataTransfer.getData('text/plain')))
    if (task) moveTask(task, to)
  }

  const actions = (t: Task) => (
    <div className="row-actions">
      <button type="button" className="btn btn--icon" onClick={() => setFormFor({ task: t })} aria-label={`Edit ${t.title}`}>
        <Icon name="edit" size={16} />
      </button>
      <button
        type="button"
        className="btn btn--icon btn--icon-danger"
        onClick={() => { setDeleteError(''); setDeleting(t) }}
        aria-label={`Delete ${t.title}`}
      >
        <Icon name="trash" size={16} />
      </button>
    </div>
  )

  const projectsPath = user ? `${basePath(user.role)}/projects` : '/'

  // On the all-tasks page, show which project each task is in.
  const projectLink = (t: Task) =>
    allMode && t.project ? (
      <Link to={`${projectsPath}/${t.project.id}`} className="task-card__project">
        <Icon name="folder" size={14} /> {t.project.name}
      </Link>
    ) : null

  if (!allMode && (!Number.isInteger(projectId) || projectId <= 0 || projectError)) {
    return (
      <div className="panel">
        <EmptyState title="Project not found">{projectError || 'Check the address and try again.'}</EmptyState>
        <p style={{ textAlign: 'center' }}><Link to={projectsPath}>Back to projects</Link></p>
      </div>
    )
  }

  return (
    <>
      <div className="page__head">
        {allMode ? (
          <div>
            <h1>Tasks{data ? ` (${data.meta.total})` : ''}</h1>
            <p className="muted">
              {user?.role === 'ADMIN' ? 'Every task across all projects.' : 'Every task across your projects.'}
            </p>
          </div>
        ) : (
          <div>
            <Link to={projectsPath} className="back-link"><Icon name="arrowLeft" size={16} /> Projects</Link>
            <h1>{project?.name ?? 'Loading…'}{data ? ` (${data.meta.total})` : ''}</h1>
            <p className="muted">{project?.description || 'Tasks in this project.'}</p>
          </div>
        )}
        <button type="button" className="btn btn--primary" onClick={() => setFormFor({})}>
          <Icon name="plus" size={18} />
          New task
        </button>
      </div>

      <div className="panel">
        <div className="filters">
          <div className="searchbox">
            <Icon name="search" size={18} />
            <input
              className="field field--search"
              type="search"
              placeholder="Search tasks by title"
              aria-label="Search tasks by title"
              value={search}
              onChange={(e) => resetPage(setSearch)(e.target.value)}
            />
          </div>
          {allMode && (
            <label className="filters__field">
              <span>Project</span>
              <select className="field field--select" value={projectFilter} onChange={(e) => resetPage(setProjectFilter)(e.target.value)}>
                <option value="">All projects</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          )}
          <label className="filters__field">
            <span>Status</span>
            <select className="field field--select" value={status} onChange={(e) => resetPage(setStatus)(e.target.value as TaskStatus | '')}>
              <option value="">All statuses</option>
              {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
            </select>
          </label>
          <label className="filters__field">
            <span>Priority</span>
            <select className="field field--select" value={priority} onChange={(e) => resetPage(setPriority)(e.target.value as Priority | '')}>
              <option value="">All priorities</option>
              {PRIORITY_ORDER.map((p) => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
            </select>
          </label>
          <label className="filters__field">
            <span>Due from</span>
            <input className="field field--date" type="date" value={dueFrom} onChange={(e) => resetPage(setDueFrom)(e.target.value)} />
          </label>
          <label className="filters__field">
            <span>Due to</span>
            <input className="field field--date" type="date" value={dueTo} onChange={(e) => resetPage(setDueTo)(e.target.value)} aria-invalid={invalidRange || undefined} />
          </label>
          {filtered && <button type="button" className="btn btn--small" onClick={clearFilters}>Clear filters</button>}
          <div className="segmented" role="group" aria-label="View" style={{ marginLeft: 'auto' }}>
            <button type="button" className={view === 'board' ? 'is-active' : ''} onClick={() => setView('board')} aria-pressed={view === 'board'} aria-label="Kanban board">
              <Icon name="kanban" size={18} />
            </button>
            <button type="button" className={view === 'list' ? 'is-active' : ''} onClick={() => setView('list')} aria-pressed={view === 'list'} aria-label="List view">
              <Icon name="list" size={18} />
            </button>
          </div>
        </div>
        {invalidRange && <p className="field-error">“Due from” must be on or before “Due to”.</p>}
      </div>

      {allMode && projectError && <ErrorNote message={projectError} />}
      {error && <ErrorNote message={error} onRetry={reload} />}
      {moveError && <ErrorNote message={moveError} />}
      {!error && !data && <LoadingBlock label="Loading tasks…" />}

      {!error && data && tasks.length === 0 && view === 'list' && (
        <div className="panel">
          <EmptyState title={filtered ? 'No tasks match these filters' : 'No tasks yet'}>
            {filtered
              ? 'Try different filters, or clear them.'
              : allMode
                ? 'Create a task with the “New task” button.'
                : 'Create the first task for this project.'}
          </EmptyState>
        </div>
      )}

      {!error && data && view === 'board' && (
        <div className={`kanban${loading ? ' is-busy' : ''}`} aria-busy={loading}>
          {STATUS_ORDER.map((col) => {
            const items = tasks.filter((t) => t.status === col)
            return (
              <section
                key={col}
                className={`kanban__col${overCol === col ? ' is-over' : ''}`}
                aria-label={STATUS_LABELS[col]}
                onDragOver={(e) => { e.preventDefault(); setOverCol(col) }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverCol(null) }}
                onDrop={onDrop(col)}
              >
                <header className="kanban__head">
                  <h2>{STATUS_LABELS[col]}</h2>
                  <span className="kanban__count">{items.length}</span>
                </header>
                {items.map((t) => (
                  <article
                    key={t.id}
                    className={`task-card${dragId === t.id ? ' is-dragging' : ''}`}
                    draggable
                    onDragStart={(e) => { e.dataTransfer.setData('text/plain', String(t.id)); setDragId(t.id) }}
                    onDragEnd={() => { setDragId(null); setOverCol(null) }}
                  >
                    <div className="task-card__top">
                      <h3>{t.title}</h3>
                      <PriorityBadge priority={t.priority} />
                    </div>
                    {projectLink(t)}
                    {t.description && <p className="task-card__desc">{t.description}</p>}
                    <div className="task-card__foot">
                      <DueBadge task={t} />
                      {actions(t)}
                    </div>
                    <label className="sr-only">
                      Move {t.title} to
                      <select value={t.status} onChange={(e) => moveTask(t, e.target.value as TaskStatus)}>
                        {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                      </select>
                    </label>
                  </article>
                ))}
                {items.length === 0 && <p className="kanban__empty">Drop a task here</p>}
                <button type="button" className="btn btn--small btn--block" onClick={() => setFormFor({ status: col })}>
                  <Icon name="plus" size={16} /> Add task
                </button>
              </section>
            )
          })}
        </div>
      )}

      {!error && data && tasks.length > 0 && view === 'list' && (
        <div className={`panel table-panel${loading ? ' is-busy' : ''}`} aria-busy={loading}>
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Task</th>
                  {allMode && <th scope="col">Project</th>}
                  <th scope="col">Status</th>
                  <th scope="col">Priority</th>
                  <th scope="col">Due</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {tasks.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <p className="task-title">{t.title}</p>
                      {t.description && <p className="task-desc">{t.description}</p>}
                    </td>
                    {allMode && <td>{projectLink(t)}</td>}
                    <td><StatusBadge status={t.status} /></td>
                    <td><PriorityBadge priority={t.priority} /></td>
                    <td><DueBadge task={t} /></td>
                    <td>{actions(t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!error && data && (
        <Pagination
          meta={data.meta}
          onPage={setPage}
          onLimit={(n) => { setLimit(n); setPage(1) }}
        />
      )}

      {formFor && (
        <TaskForm
          projectId={allMode ? undefined : projectId}
          projects={projects}
          task={formFor.task}
          defaultStatus={formFor.status}
          onClose={() => setFormFor(null)}
          onSaved={() => { setFormFor(null); reload() }}
        />
      )}

      {deleting && (
        <Modal title="Delete task" onClose={() => setDeleting(null)}>
          <p>Delete <strong>{deleting.title}</strong>? This cannot be undone.</p>
          {deleteError && <p className="note note--error" role="alert">{deleteError}</p>}
          <div className="form__actions">
            <button type="button" className="btn" onClick={() => setDeleting(null)}>Keep task</button>
            <button type="button" className="btn btn--danger" onClick={confirmDelete} disabled={deleteBusy}>
              {deleteBusy ? 'Deleting…' : 'Delete task'}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
