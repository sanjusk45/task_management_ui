import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Icon } from '../Icon'
import { Sidebar } from './Sidebar'

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="shell">
      <Sidebar open={menuOpen} onNavigate={() => setMenuOpen(false)} />
      {menuOpen && <div className="shell__scrim" onClick={() => setMenuOpen(false)} />}

      <div className="shell__main">
        <header className="mobilebar">
          <button type="button" className="btn btn--icon" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          <strong>TaskFlow</strong>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
