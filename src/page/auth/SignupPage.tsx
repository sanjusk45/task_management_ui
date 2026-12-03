import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Icon } from '../../components/Icon'
import { AuthLayout, IconField, PasswordToggle } from './AuthLayout'
import { useAuth } from '../../hooks/useAuth'
import { errorMessage } from '../../utils/errors'
import { homePath } from '../../utils/roles'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Errors = { name?: string; email?: string; password?: string; confirm?: string }

export default function SignupPage() {
  const { signup } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const next: Errors = {}
    if (name.trim().length < 2) next.name = 'Enter your name (at least 2 characters)'
    if (!EMAIL_PATTERN.test(email.trim())) next.email = 'Enter a valid email address'
    if (password.length < 8) next.password = 'Use at least 8 characters'
    else if (password.length > 72) next.password = 'Use 72 characters or fewer'
    if (confirm !== password) next.confirm = 'Passwords do not match'
    setErrors(next)
    if (Object.keys(next).length) return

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

  const toggle = <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((s) => !s)} />

  return (
    <AuthLayout title="Create account" subtitle="Start organizing your projects and tasks in minutes.">
      <form className="form" onSubmit={submit} noValidate>
        <IconField
          id="signup-name"
          label="Full name"
          icon="user"
          autoComplete="name"
          placeholder="Enter your full name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
        <IconField
          id="signup-email"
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
          id="signup-password"
          label="Password"
          icon="lock"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          trailing={toggle}
        />
        <IconField
          id="signup-confirm"
          label="Confirm password"
          icon="lock"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />

        {formError && <p className="note note--error" role="alert">{formError}</p>}

        <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={busy}>
          {busy ? 'Creating account…' : <>Create account <Icon name="arrowRight" size={18} /></>}
        </button>
      </form>

      <p className="auth__switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
