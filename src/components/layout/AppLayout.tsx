import { useState, type FormEvent } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { basePath } from '../../utils/roles'
import { Avatar } from '../Avatar'
import { Icon } from '../Icon'
import { Sidebar } from './Sidebar'

function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [now] = useState(() => new Date())
  if (!user) return null

  // Searches projects by name: opens the projects page with the search filled in.
  function submit(e: FormEvent) {
    e.preventDefault()
    const q = query.trim()
    navigate(`${basePath(user!.role)}/projects${q ? `?search=${encodeURIComponent(q)}` : ''}`)
    setQuery('')
  }

  return (
    <header className="panel topbar">
      <button type="button" className="btn btn--icon topbar__menu" onClick={onMenu} aria-label="Open menu">
        <Icon name="menu" />
      </button>
      <form className="topbar__search" role="search" onSubmit={submit}>
        <Icon name="search" size={18} />
        <input
          className="field"
          type="search"
          placeholder="Search projects…"
          aria-label="Search projects"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </form>
      <div className="topbar__right">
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

  return (
    <div className="app">
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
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
