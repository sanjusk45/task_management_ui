import { Icon, type IconName } from './Icon'

export type StatTone = 'accent' | 'success' | 'warn' | 'danger'

const toneColor: Record<StatTone, string> = {
  accent: '#6246ea',
  success: '#1c8754',
  warn: '#d08a1a',
  danger: '#c03a2b',
}

// Tiny line chart in the corner of a stat card.
function Sparkline({ values, color }: { values: number[]; color: string }) {
  if (values.length < 2) return null
  const max = Math.max(1, ...values)
  const pts = values.map((v, i) => [(i / (values.length - 1)) * 100, 36 - (v / max) * 30])
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ')
  return (
    <svg className="stat__spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <path d={`${line} L100 40 L0 40 Z`} fill={color} opacity="0.12" />
      <path d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function StatCard({ label, value, icon, tone = 'accent', foot, footTone, trend }: {
  label: string
  value: number
  icon: IconName
  tone?: StatTone
  foot?: string
  footTone?: 'up' | 'down'
  trend?: number[]
}) {
  return (
    <div className={`panel stat stat--${tone}`}>
      <div>
        <p className="stat__head">
          <span className="stat__icon"><Icon name={icon} size={18} /></span>
          {label}
        </p>
      </div>
      {trend ? <Sparkline values={trend} color={toneColor[tone]} /> : <span />}
      <p className="stat__value">{value}</p>
      {foot && (
        <p className={`stat__foot${footTone ? ` stat__foot--${footTone}` : ''}`}>
          {footTone && <Icon name={footTone === 'up' ? 'trendUp' : 'trendDown'} size={15} />}
          {foot}
        </p>
      )}
    </div>
  )
}
