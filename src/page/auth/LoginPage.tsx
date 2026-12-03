import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { AuthLayout, IconField, PasswordToggle } from './AuthLayout'
import { useAuth } from '../../hooks/useAuth'
import { errorMessage } from '../../utils/errors'
import { homePath } from '../../utils/roles'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DEMO_PASSWORD = 'Password123'

// Seeded by the backend's `npm run db:seed` (admin comes from ADMIN_EMAIL in its .env).
const demoAccounts = [
  { label: 'Admin account', email: import.meta.env.VITE_DEMO_ADMIN_EMAIL ?? 'admin@example.com' },
  { label: 'Member account', email: 'alice@example.com' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next: typeof errors = {}
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address'
    if (!password) next.password = 'Enter your password'
    setErrors(next)
    if (next.email || next.password) return

    setBusy(true)
    setFormError('')
    try {
      const user = await login(email, password, remember)
      navigate(homePath(user.role), { replace: true })
    } catch (err) {
      setFormError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <AuthLayout title="Sign in" subtitle="Welcome back! Enter your details to access your Task Management account.">
      <form className="form" onSubmit={submit} noValidate>
        <IconField
          id="login-email"
          label="Email address"
          icon="mail"
          type="email"
          autoComplete="email"
          placeholder="Enter your email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <IconField
          id="login-password"
          label="Password"
          icon="lock"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          trailing={<PasswordToggle shown={showPassword} onToggle={() => setShowPassword((s) => !s)} />}
        />

        <label className="checkbox">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          <span className="checkbox__box" aria-hidden="true"><Icon name="check" size={14} /></span>
          Keep me signed in
        </label>

        {formError && <p className="note note--error" role="alert">{formError}</p>}

        <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>
          {busy ? 'Signing in…' : <>Sign in <Icon name="arrowRight" size={18} /></>}
        </button>
      </form>

      <div className="demo">
        <p className="muted">Demo accounts (password: {DEMO_PASSWORD})</p>
        <div className="demo__buttons">
          {demoAccounts.map((a) => (
            <button
              key={a.label}
              type="button"
              className="btn btn--small"
              onClick={() => { setEmail(a.email); setPassword(DEMO_PASSWORD); setErrors({}); setFormError('') }}
            >
              <Icon name="user" size={16} />
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <p className="auth__switch">
        New here? <Link to="/signup">Create an account</Link>
      </p>
    </AuthLayout>
  )
}
