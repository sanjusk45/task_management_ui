import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks'
import { Avatar, Icon } from '../ui'
import { SessionTimer } from './SessionTimer'
import { Sidebar } from './Sidebar'

function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user } = useAuth()
  const [now] = useState(() => new Date())
  if (!user) return null

  return (
    <header className="panel topbar">
      <button type="button" className="btn btn--icon topbar__menu" onClick={onMenu} aria-label="Open menu">
        <Icon name="menu" />
      </button>
      <div className="topbar__right">
        <SessionTimer />
        <span className="today">
          <Icon name="calendar" size={16} />
          <span>
            {now.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
            <small>{now.toLocaleDateString('en-GB', { weekday: 'long' })}</small>
          </span>
        </span>
        <div className="topbar__user">
          <Avatar name={user.name} id={user.id} />
          <div className="topbar__user-text">
            <strong>{user.name}</strong>
            <span>{user.role === 'ADMIN' ? 'Administrator' : 'Member'}</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  // Icons-only sidebar; remembered between visits.
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('tms_sidebar') === 'collapsed')
  const toggleCollapsed = () =>
    setCollapsed((c) => {
      localStorage.setItem('tms_sidebar', c ? 'expanded' : 'collapsed')
      return !c
    })

  return (
    <div className={`app${collapsed ? ' is-collapsed' : ''}`}>
      <Sidebar open={menuOpen} collapsed={collapsed} onToggle={toggleCollapsed} onNavigate={() => setMenuOpen(false)} />
      {menuOpen && <div className="app__scrim" onClick={() => setMenuOpen(false)} />}
      <div className="app__main">
        <Topbar onMenu={() => setMenuOpen(true)} />
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
