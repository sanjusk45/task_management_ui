import { Icon } from './Icon'
import type { PageMeta } from '../types'

const PAGE_SIZES = [5, 10, 20, 50]

export function Pagination({ meta, onPage, onLimit }: {
  meta: PageMeta
  onPage: (page: number) => void
  onLimit: (limit: number) => void
}) {
  if (meta.total === 0) return null
  const totalPages = Math.max(1, meta.totalPages)
  return (
    <nav className="pagination" aria-label="Pagination">
      <p className="muted">
        Showing {(meta.page - 1) * meta.limit + 1}–{Math.min(meta.page * meta.limit, meta.total)} of {meta.total}
      </p>
      <div className="pagination__controls">
        <label>
          <span className="sr-only">Rows per page</span>
          <select className="field field--select" value={meta.limit} onChange={(e) => onLimit(Number(e.target.value))}>
            {PAGE_SIZES.map((n) => <option key={n} value={n}>{n} per page</option>)}
          </select>
        </label>
        <button type="button" className="btn btn--icon" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)} aria-label="Previous page">
          <Icon name="chevronLeft" size={18} />
        </button>
        <span className="pagination__page">Page {meta.page} of {totalPages}</span>
        <button type="button" className="btn btn--icon" disabled={meta.page >= totalPages} onClick={() => onPage(meta.page + 1)} aria-label="Next page">
          <Icon name="chevronRight" size={18} />
        </button>
      </div>
    </nav>
  )
}
