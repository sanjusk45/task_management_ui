import { NavLink } from 'react-router-dom'
import { Icon, type IconName } from '../Icon'
import { Avatar } from '../Avatar'
import { useAuth } from '../../hooks/useAuth'
import { basePath } from '../../utils/roles'

const links: { to: string; label: string; icon: IconName }[] = [
  { to: 'dashboard', label: 'Dashboard', icon: 'home' },
  { to: 'projects', label: 'Projects', icon: 'folder' },
]

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  const { user, logout } = useAuth()
  if (!user) return null
  const base = basePath(user.role)

  return (
    <aside className={`sidebar${open ? ' is-open' : ''}`} aria-label="Main navigation">
      <div className="brand">
        <span className="brand__mark"><Icon name="clipboard" size={22} /></span>
        <span className="brand__name">Task Management</span>
      </div>

      <nav className="nav">
        <p className="nav__title">Menu</p>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={`${base}/${l.to}`}
            className={({ isActive }) => `nav__link${isActive ? ' is-active' : ''}`}
            onClick={onNavigate}
          >
            <Icon name={l.icon} />
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar__foot">
        <div className="usercard">
          <Avatar name={user.name} id={user.id} />
          <div>
            <p className="usercard__name">{user.name}</p>
            <p className="usercard__role">{user.role === 'ADMIN' ? 'Administrator' : 'Member'}</p>
          </div>
        </div>
        <button type="button" className="btn btn--block" onClick={logout}>
          <Icon name="logout" size={18} />
          Log out
        </button>
      </div>
    </aside>
  )
}
