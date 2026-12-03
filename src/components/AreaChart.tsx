import { useState } from 'react'

export interface Series {
  label: string
  color: string
  values: number[]
}

const W = 600
const H = 220
const PAD = { top: 12, right: 8, bottom: 26, left: 28 }

// Smooth line + soft area per series, with a hover cursor showing each day's values.
export function AreaChart({ labels, series }: { labels: string[]; series: Series[] }) {
  const [hover, setHover] = useState<number | null>(null)
  const n = labels.length
  const max = Math.max(4, ...series.flatMap((s) => s.values))
  const top = Math.ceil(max / 4) * 4
  const x = (i: number) => PAD.left + (n <= 1 ? 0 : (i / (n - 1)) * (W - PAD.left - PAD.right))
  const y = (v: number) => PAD.top + (1 - v / top) * (H - PAD.top - PAD.bottom)

  const path = (values: number[]) =>
    values
      .map((v, i) => {
        if (i === 0) return `M${x(0)} ${y(v)}`
        const cx = (x(i - 1) + x(i)) / 2
        return `C${cx} ${y(values[i - 1])} ${cx} ${y(v)} ${x(i)} ${y(v)}`
      })
      .join(' ')

  const ticks = [0, 1, 2, 3, 4].map((k) => (top / 4) * k)
  const step = n > 8 ? 2 : 1

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={series.map((s) => `${s.label}: ${s.values.join(', ')}`).join('. ')}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.label} id={`area-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={s.color} stopOpacity="0.28" />
              <stop offset="1" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line className="chart__grid" x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} />
            <text className="chart__axis" x={PAD.left - 8} y={y(t) + 3} textAnchor="end">{t}</text>
          </g>
        ))}
        {labels.map((l, i) =>
          i % step === 0 || i === n - 1 ? (
            <text key={l} className="chart__axis" x={x(i)} y={H - 6} textAnchor="middle">{l}</text>
          ) : null,
        )}
        {series.map((s, i) => (
          <g key={s.label}>
            <path d={`${path(s.values)} L${x(n - 1)} ${y(0)} L${x(0)} ${y(0)} Z`} fill={`url(#area-${i})`} />
            <path className="chart__line" d={path(s.values)} stroke={s.color} vectorEffect="non-scaling-stroke" />
          </g>
        ))}
        {hover !== null && (
          <>
            <line className="chart__cursor" x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={H - PAD.bottom} vectorEffect="non-scaling-stroke" />
            {series.map((s) => (
              <circle key={s.label} className="chart__dot" cx={x(hover)} cy={y(s.values[hover])} r="5" fill={s.color} vectorEffect="non-scaling-stroke" />
            ))}
          </>
        )}
        {labels.map((l, i) => (
          <rect
            key={l}
            className="chart__hit"
            x={x(i) - (W - PAD.left - PAD.right) / Math.max(1, n - 1) / 2}
            y={0}
            width={(W - PAD.left - PAD.right) / Math.max(1, n - 1)}
            height={H}
            onMouseEnter={() => setHover(i)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>
      {hover !== null && (
        <div className="chart__tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(Math.min(...series.map((s) => y(s.values[hover]))) / H) * 15}rem` }}>
          {labels[hover]} · {series.map((s) => `${s.label} ${s.values[hover]}`).join(' · ')}
        </div>
      )}
      <div className="chart__legend">
        {series.map((s) => (
          <span key={s.label}><i style={{ background: s.color }} />{s.label}</span>
        ))}
      </div>
    </div>
  )
}
