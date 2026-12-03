import { Icon, type IconName } from './Icon'

export type StatTone = 'accent' | 'success' | 'warn' | 'danger'

export function StatCard({ label, value, icon, tone = 'accent', hint }: {
  label: string
  value: number
  icon: IconName
  tone?: StatTone
  hint?: string
}) {
  return (
    <div className={`panel stat stat--${tone}`}>
      <span className="stat__icon"><Icon name={icon} size={22} /></span>
      <div>
        <p className="stat__label">{label}</p>
        <p className="stat__value">{value}</p>
        {hint && <p className="stat__hint">{hint}</p>}
      </div>
    </div>
  )
}
