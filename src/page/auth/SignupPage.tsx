import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthCard } from '../../features/auth/components/AuthCard'
import { useAuth } from '../../hooks/useAuth'
import { errorMessage } from '../../utils/errors'
import { homePath } from '../../utils/roles'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Errors = { name?: string; email?: string; password?: string }

export default function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next: Errors = {}
    if (name.trim().length < 2) next.name = 'Enter your name (at least 2 characters)'
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address'
    if (password.length < 8) next.password = 'Use at least 8 characters'
    setErrors(next)
    if (next.name || next.email || next.password) return

    setBusy(true)
    setFormError('')
    try {
      const user = await signup(name, email, password)
      navigate(homePath(user.role), { replace: true })
    } catch (err) {
      setFormError(errorMessage(err))
      setBusy(false)
    }
  }

  return (
    <AuthCard title="Create account" subtitle="Start organizing your projects and tasks.">
      <form className="form" onSubmit={submit} noValidate>
        <div>
          <label className="label" htmlFor="signup-name">Full name</label>
          <input
            id="signup-name"
            className="field"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? 'signup-name-error' : undefined}
          />
          {errors.name && <p id="signup-name-error" className="field-error">{errors.name}</p>}
        </div>
        <div>
          <label className="label" htmlFor="signup-email">Email</label>
          <input
            id="signup-email"
            className="field"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
          />
          {errors.email && <p id="signup-email-error" className="field-error">{errors.email}</p>}
        </div>
        <div>
          <label className="label" htmlFor="signup-password">Password</label>
          <input
            id="signup-password"
            className="field"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? 'signup-password-error' : undefined}
          />
          {errors.password && <p id="signup-password-error" className="field-error">{errors.password}</p>}
        </div>

        {formError && <p className="note note--error" role="alert">{formError}</p>}

        <button type="submit" className="btn btn--primary btn--block" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="auth__switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthCard>
  )
}
