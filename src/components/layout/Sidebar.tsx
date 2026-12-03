import { NavLink } from 'react-router-dom'
import { useAuth } from '@/hooks'
import { basePath } from '@/utils'
import { Icon, type IconName, Avatar } from '../ui'

const links: { to: string; label: string; icon: IconName }[] = [
  { to: 'dashboard', label: 'Dashboard', icon: 'home' },
  { to: 'projects', label: 'Projects', icon: 'folder' },
  { to: 'tasks', label: 'Tasks', icon: 'kanban' },
]

// `collapsed` = icons only (desktop). `open` = slid in on small screens.
export function Sidebar({ open, collapsed, onToggle, onNavigate }: {
  open: boolean
  collapsed: boolean
  onToggle: () => void
  onNavigate: () => void
}) {
  const { user, logout } = useAuth()
  if (!user) return null
  const base = basePath(user.role)
  const roleLabel = user.role === 'ADMIN' ? 'Administrator' : 'Member'

  return (
    <aside className={`sidebar${open ? ' is-open' : ''}${collapsed ? ' is-collapsed' : ''}`} aria-label="Main navigation">
      {/* Clicking the logo collapses / expands the sidebar (desktop). */}
      <div className="brand">
        <button
          type="button"
          className="brand__mark brand__toggle"
          onClick={onToggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Icon name="clipboard" size={22} />
        </button>
        <span className="brand__name sidebar__text">Task Management</span>
      </div>

      <nav className="nav">
        <p className="nav__title sidebar__text">Menu</p>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={`${base}/${l.to}`}
            className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`}
            onClick={onNavigate}
            title={collapsed ? l.label : undefined}
            aria-label={collapsed ? l.label : undefined}
          >
            <Icon name={l.icon} />
            <span className="sidebar__text">{l.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__foot">
        <div className="usercard" title={collapsed ? `${user.name} · ${roleLabel}` : undefined}>
          <Avatar name={user.name} id={user.id} />
          <div className="sidebar__text">
            <p className="usercard__name">{user.name}</p>
            <p className="usercard__role">{roleLabel}</p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn--block"
          onClick={() => logout()}
          title={collapsed ? 'Log out' : undefined}
          aria-label={collapsed ? 'Log out' : undefined}
        >
          <Icon name="logout" size={18} />
          <span className="sidebar__text">Log out</span>
        </button>
      </div>
    </aside>
  )
}
