import { useEffect, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Icon } from '../../components/Icon'

const slides = [
  {
    eyebrow: 'Plan · Organize · Achieve',
    title: ['Manage Your', 'Tasks', 'Efficiently'],
    text: 'Organize your projects, track progress, and get more done — all in one place.',
  },
  {
    eyebrow: 'Board · List · Focus',
    title: ['See Every', 'Task', 'At A Glance'],
    text: 'Switch between a Kanban board and a list, then filter by status, priority or due date.',
  },
  {
    eyebrow: 'Track · Deliver · Repeat',
    title: ['Never Miss', 'A', 'Deadline'],
    text: 'Your dashboard shows what is done, what is pending and what is already overdue.',
  },
]

const SLIDE_MS = 6000

function Illustration() {
  return (
    <svg className="auth-hero__art" viewBox="0 0 420 340" aria-hidden="true">
      <defs>
        <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b7bff" />
          <stop offset="1" stopColor="#4c35d8" />
        </linearGradient>
        <linearGradient id="board" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dcd8fb" />
        </linearGradient>
        <linearGradient id="clock" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8f7dff" />
          <stop offset="1" stopColor="#5135e0" />
        </linearGradient>
      </defs>
      <path d="M70 230c-40-40-30-110 10-140 10 50 30 100-10 140z" fill="url(#leaf)" opacity="0.85" />
      <path d="M350 160c40-20 60-60 50-100-40 20-60 60-50 100z" fill="url(#leaf)" opacity="0.75" />
      <g transform="rotate(12 210 170)">
        <rect x="118" y="40" width="190" height="250" rx="22" fill="#6c55f0" />
        <rect x="128" y="48" width="170" height="232" rx="16" fill="url(#board)" />
        <rect x="178" y="26" width="70" height="30" rx="10" fill="#5b44e6" />
        <circle cx="213" cy="24" r="10" fill="none" stroke="#5b44e6" strokeWidth="6" />
        {[92, 150, 208].map((y) => (
          <g key={y}>
            <rect x="148" y={y} width="34" height="34" rx="9" fill="#6c55f0" />
            <path d={`M156 ${y + 17}l7 7 12-14`} stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="196" y={y + 6} width="84" height="9" rx="4.5" fill="#c9c1fb" />
            <rect x="196" y={y + 21} width="56" height="8" rx="4" fill="#ddd8fd" />
          </g>
        ))}
      </g>
      <circle cx="300" cy="250" r="66" fill="url(#clock)" />
      <circle cx="300" cy="250" r="50" fill="#f4f2ff" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6
        return <circle key={i} cx={300 + Math.sin(a) * 40} cy={250 - Math.cos(a) * 40} r="2.6" fill="#7a66f2" />
      })}
      <path d="M300 250v-26M300 250l20 8" stroke="#4c35d8" strokeWidth="6" strokeLinecap="round" />
      <circle cx="300" cy="250" r="6" fill="#4c35d8" />
    </svg>
  )
}

function Hero() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), SLIDE_MS)
    return () => clearInterval(id)
  }, [paused, index])

  const slide = slides[index]
  const go = (step: number) => setIndex((i) => (i + step + slides.length) % slides.length)

  return (
    <section className="auth-hero" aria-label="About Task Management">
      <div className="auth-hero__brand">
        <span className="brand__mark brand__mark--glass"><Icon name="clipboard" size={24} /></span>
        <span>Task Management</span>
      </div>

      <Illustration />

      <div className="auth-hero__copy" key={index} aria-live={paused ? 'polite' : 'off'}>
        <p className="auth-hero__eyebrow">{slide.eyebrow}</p>
        <h2 className="auth-hero__title">
          {slide.title[0]}
          <br />
          {slide.title[1]} <span>{slide.title[2]}</span>
        </h2>
        <p className="auth-hero__text">{slide.text}</p>
      </div>

      <div className="auth-hero__controls">
        <div className="auth-hero__dots" role="tablist" aria-label="Slides">
          {slides.map((s, i) => (
            <button
              key={s.eyebrow}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}`}
              className={i === index ? 'is-active' : ''}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <div className="auth-hero__buttons">
          <button type="button" onClick={() => go(-1)} aria-label="Previous slide"><Icon name="chevronLeft" size={20} /></button>
          <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Play slides' : 'Pause slides'}>
            <Icon name={paused ? 'play' : 'pause'} size={18} />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next slide"><Icon name="chevronRight" size={20} /></button>
        </div>
      </div>
    </section>
  )
}

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="auth-split">
      <Hero />
      <section className="auth-side">
        <div className="auth-card">
          <span className="brand__mark brand__mark--lg"><Icon name="clipboard" size={30} /></span>
          <p className="auth-card__app">Task Management</p>
          <h1>{title}</h1>
          <p className="muted auth-card__sub">{subtitle}</p>
          {children}
        </div>
      </section>
    </main>
  )
}

// Text field with a leading icon, used by the login and signup forms.
export function IconField({
  id, label, icon, error, trailing, ...input
}: {
  id: string
  label: string
  icon: 'mail' | 'lock' | 'user'
  error?: string
  trailing?: ReactNode
} & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="icon-field">
        <span className="icon-field__icon"><Icon name={icon} size={19} /></span>
        <input
          id={id}
          className="field icon-field__input"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...input}
        />
        {trailing}
      </div>
      {error && <p id={`${id}-error`} className="field-error">{error}</p>}
    </div>
  )
}

export function PasswordToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  return (
    <button type="button" className="icon-field__toggle" onClick={onToggle} aria-label={shown ? 'Hide password' : 'Show password'}>
      <Icon name={shown ? 'eyeOff' : 'eye'} size={19} />
    </button>
  )
}
