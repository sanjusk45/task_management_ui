import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCard } from '../../features/auth/components/AuthCard'
import { useAuth } from '../../hooks/useAuth'
import { errorMessage } from '../../utils/errors'
import { homePath } from '../../utils/roles'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const demoAccounts = [
  { label: 'Admin account', email: 'admin@example.com' },
  { label: 'Member account', email: 'alice@example.com' },
]

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
      const user = await login(email, password)
      navigate(homePath(user.role), { replace: true })
    } catch (err) {
      setFormError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Sign in" subtitle="Use your account to open your projects.">
      <form className="form" onSubmit={submit} noValidate>
        <div>
          <label className="label" htmlFor="login-email">Email</label>
          <input
            id="login-email"
            className="field"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'login-email-error' : undefined}
          />
          {errors.email && <p id="login-email-error" className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label className="label" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            className="field"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? 'login-password-error' : undefined}
          />
          {errors.password && <p id="login-password-error" className="field-error">{errors.password}</p>}
        </div>

        {formError && <p className="note note--error" role="alert">{formError}</p>}

        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      <div className="demo">
        <p className="muted">Demo accounts (password: Password123)</p>
        <div className="demo__buttons">
          {demoAccounts.map((a) => (
            <button
              key={a.email}
              type="button"
              className="btn btn--small"
              onClick={() => { setEmail(a.email); setPassword('Password123'); setErrors({}); setFormError('') }}
            >
              {a.label}
            </button>
          ))}
        </div>
      </div>

      <p className="auth__switch">
        New here? <Link to="/signup">Create an account</Link>
      </p>
    </AuthCard>
  )
}
