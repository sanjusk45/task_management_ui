export interface DonutSlice {
  label: string
  value: number
  color: string
}

const RADIUS = 52
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

export function DonutChart({ slices, centerLabel }: { slices: DonutSlice[]; centerLabel: string }) {
  const total = slices.reduce((sum, s) => sum + s.value, 0)
  // Each arc starts where the previous one ended (computed up front, not while rendering).
  const arcs = slices.map((s, i) => ({
    ...s,
    length: total === 0 ? 0 : (s.value / total) * CIRCUMFERENCE,
    start: total === 0 ? 0 : (slices.slice(0, i).reduce((sum, x) => sum + x.value, 0) / total) * CIRCUMFERENCE,
  }))

  return (
    <div className="donut">
      <svg viewBox="0 0 140 140" role="img" aria-label={`${centerLabel}: ${slices.map((s) => `${s.label} ${s.value}`).join(', ')}`}>
        <circle className="donut__track" cx="70" cy="70" r={RADIUS} />
        {arcs
          .filter((a) => a.length > 0)
          .map((a) => (
            <circle
              key={a.label}
              cx="70"
              cy="70"
              r={RADIUS}
              fill="none"
              stroke={a.color}
              strokeWidth="14"
              strokeDasharray={`${Math.max(a.length - 2, 0)} ${CIRCUMFERENCE}`}
              strokeDashoffset={-a.start}
              transform="rotate(-90 70 70)"
            />
          ))}
        <text x="70" y="68" textAnchor="middle" className="donut__total">{total}</text>
        <text x="70" y="86" textAnchor="middle" className="donut__caption">{centerLabel}</text>
      </svg>
      <ul className="legend">
        {slices.map((s) => (
          <li key={s.label}>
            <span className="legend__dot" style={{ background: s.color }} />
            <span>{s.label}</span>
            <strong>{s.value}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}
