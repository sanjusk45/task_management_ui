import { useCallback, useEffect, useState } from 'react'
import { Avatar } from '../../../components/Avatar'
import { Badge } from '../../../components/Badge'
import { EmptyState, ErrorNote, LoadingBlock } from '../../../components/Feedback'
import { Icon } from '../../../components/Icon'
import { Modal } from '../../../components/Modal'
import { useApiError } from '../../../hooks/useApiError'
import { useDebouncedValue } from '../../../hooks/useDebouncedValue'
import { formatDate, projectCode } from '../../../utils/format'
import { projectApi } from '../api/projectApi'
import { ProjectForm } from './ProjectForm'
import type { Paginated, Project, Role } from '../../../types'

type ViewMode = 'table' | 'grid'
type Result = { key: string; data?: Paginated<Project>; error?: string }

const PAGE_SIZES = [5, 10, 20]

export function ProjectsView({ role }: { role: Role }) {
  const isAdmin = role === 'ADMIN'
  const handleError = useApiError()

  const [view, setView] = useState<ViewMode>('table')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [reloadKey, setReloadKey] = useState(0)
  const [result, setResult] = useState<Result | null>(null)

  const [formFor, setFormFor] = useState<Project | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Project | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  const debouncedSearch = useDebouncedValue(search)
  const key = `${page}|${limit}|${debouncedSearch}|${reloadKey}`

  useEffect(() => {
    let active = true
    projectApi
      .list({ page, limit, search: debouncedSearch })
      .then((data) => active && setResult({ key, data }))
      .catch((err) => active && setResult({ key, error: handleError(err) }))
    return () => {
      active = false
    }
  }, [key, page, limit, debouncedSearch, handleError])

  const reload = useCallback(() => setReloadKey((n) => n + 1), [])
  const loading = result?.key !== key
  const error = result?.key === key ? result.error : undefined
  const data = result?.data
  const projects = data?.data ?? []
  const meta = data?.meta

  async function confirmDelete() {
    if (!deleting) return
    setDeleteBusy(true)
    setDeleteError('')
    try {
      await projectApi.remove(deleting.id)
      if (projects.length === 1 && page > 1) setPage(page - 1)
      setDeleting(null)
      reload()
    } catch (err) {
      setDeleteError(handleError(err))
    } finally {
      setDeleteBusy(false)
    }
  }

  const rowActions = (p: Project) => (
    <div className="row-actions">
      <button type="button" className="btn btn--icon" onClick={() => setFormFor(p)} aria-label={`Edit ${p.name}`}>
        <Icon name="edit" size={17} />
      </button>
      <button
        type="button"
        className="btn btn--icon btn--icon-danger"
        onClick={() => { setDeleteError(''); setDeleting(p) }}
        aria-label={`Delete ${p.name}`}
      >
        <Icon name="trash" size={17} />
      </button>
    </div>
  )

  return (
    <>
      <div className="page__head">
        <div>
          <h1>Projects{meta ? ` (${meta.total})` : ''}</h1>
          <p className="muted">{isAdmin ? 'Every project in the organization.' : 'Projects you own.'}</p>
        </div>
        <button type="button" className="btn btn--primary" onClick={() => setFormFor('new')}>
          <Icon name="plus" size={18} />
          New project
        </button>
      </div>

      <div className="toolbar">
        <div className="searchbox">
          <Icon name="search" size={18} />
          <input
            className="field field--search"
            type="search"
            placeholder="Search projects by name"
            aria-label="Search projects by name"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          />
        </div>
        <div className="segmented" role="group" aria-label="View">
          <button type="button" className={view === 'table' ? 'is-active' : ''} onClick={() => setView('table')} aria-pressed={view === 'table'} aria-label="Table view">
            <Icon name="list" size={18} />
          </button>
          <button type="button" className={view === 'grid' ? 'is-active' : ''} onClick={() => setView('grid')} aria-pressed={view === 'grid'} aria-label="Card view">
            <Icon name="grid" size={18} />
          </button>
        </div>
      </div>

      {error && <ErrorNote message={error} onRetry={reload} />}

      {!error && !data && <LoadingBlock label="Loading projects…" />}

      {!error && data && projects.length === 0 && (
        <div className="panel">
          <EmptyState title={debouncedSearch ? 'No projects match your search' : 'No projects yet'}>
            {debouncedSearch ? 'Try a different name.' : 'Create your first project to start adding tasks.'}
          </EmptyState>
        </div>
      )}

      {!error && data && projects.length > 0 && view === 'table' && (
        <div className={`panel table-panel${loading ? ' is-busy' : ''}`} aria-busy={loading}>
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Project ID</th>
                  <th scope="col">Project</th>
                  {isAdmin && <th scope="col">Owner</th>}
                  <th scope="col">Tasks</th>
                  <th scope="col">Created</th>
                  <th scope="col"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p, i) => (
                  <tr key={p.id}>
                    <td className="num">{(meta!.page - 1) * meta!.limit + i + 1}</td>
                    <td><span className="code">{projectCode(p.id)}</span></td>
                    <td>
                      <div className="cell-project">
                        <span className="cell-project__icon"><Icon name="folder" size={18} /></span>
                        <div>
                          <p className="cell-project__name">{p.name}</p>
                          {p.description && <p className="cell-project__desc">{p.description}</p>}
                        </div>
                      </div>
                    </td>
                    {isAdmin && (
                      <td>
                        {p.owner && (
                          <div className="cell-owner">
                            <Avatar name={p.owner.name} id={p.owner.id} size="sm" />
                            {p.owner.name}
                          </div>
                        )}
                      </td>
                    )}
                    <td>
                      <Badge tone={p._count?.tasks ? 'info' : 'neutral'}>
                        {p._count?.tasks ?? 0} {p._count?.tasks === 1 ? 'task' : 'tasks'}
                      </Badge>
                    </td>
                    <td className="num">{formatDate(p.created_at)}</td>
                    <td>{rowActions(p)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!error && data && projects.length > 0 && view === 'grid' && (
        <div className={`cards${loading ? ' is-busy' : ''}`} aria-busy={loading}>
          {projects.map((p) => (
            <article className="panel project-card" key={p.id}>
              <div className="project-card__top">
                <span className="cell-project__icon"><Icon name="folder" size={18} /></span>
                <span className="code">{projectCode(p.id)}</span>
              </div>
              <h3>{p.name}</h3>
              <p className="muted project-card__desc">{p.description ?? 'No description'}</p>
              <div className="project-card__foot">
                <Badge tone={p._count?.tasks ? 'info' : 'neutral'}>{p._count?.tasks ?? 0} tasks</Badge>
                {isAdmin && p.owner && <span className="cell-owner"><Avatar name={p.owner.name} id={p.owner.id} size="sm" />{p.owner.name}</span>}
                {rowActions(p)}
              </div>
            </article>
          ))}
        </div>
      )}

      {!error && meta && meta.total > 0 && (
        <nav className="pagination" aria-label="Pagination">
          <p className="muted">
            Showing {(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
          </p>
          <div className="pagination__controls">
            <label className="pagination__size">
              <span className="sr-only">Rows per page</span>
              <select className="field field--select" value={limit} onChange={(e) => { setLimit(Number(e.target.value)); setPage(1) }}>
                {PAGE_SIZES.map((n) => <option key={n} value={n}>{n} per page</option>)}
              </select>
            </label>
            <button type="button" className="btn btn--icon" disabled={meta.page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page">
              <Icon name="chevronLeft" size={18} />
            </button>
            <span className="pagination__page">Page {meta.page} of {meta.totalPages}</span>
            <button type="button" className="btn btn--icon" disabled={meta.page >= meta.totalPages} onClick={() => setPage(page + 1)} aria-label="Next page">
              <Icon name="chevronRight" size={18} />
            </button>
          </div>
        </nav>
      )}

      {formFor && (
        <ProjectForm
          project={formFor === 'new' ? undefined : formFor}
          onClose={() => setFormFor(null)}
          onSaved={() => { setFormFor(null); reload() }}
        />
      )}

      {deleting && (
        <Modal title="Delete project" onClose={() => setDeleting(null)}>
          <p>
            Delete <strong>{deleting.name}</strong>? Its {deleting._count?.tasks ?? 0} tasks will be deleted too. This cannot be undone.
          </p>
          {deleteError && <p className="note note--error" role="alert">{deleteError}</p>}
          <div className="form__actions">
            <button type="button" className="btn" onClick={() => setDeleting(null)}>Keep project</button>
            <button type="button" className="btn btn--danger" onClick={confirmDelete} disabled={deleteBusy}>
              {deleteBusy ? 'Deleting…' : 'Delete project'}
            </button>
          </div>
        </Modal>
      )}
    </>
  )
}
