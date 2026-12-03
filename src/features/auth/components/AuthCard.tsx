import type { ReactNode } from 'react'
import { Icon } from '../../../components/Icon'

export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="auth">
      <div className="auth__card panel">
        <div className="brand brand--center">
          <span className="brand__mark"><Icon name="tasks" size={22} /></span>
          <span className="brand__name">TaskFlow</span>
        </div>
        <h1>{title}</h1>
        <p className="muted auth__sub">{subtitle}</p>
        {children}
      </div>
    </main>
  )
}
