import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import AuthHero from '../components/auth/AuthHero.jsx'
import { getPostLoginPath, login, saveSession } from '../lib/auth.js'
import { toFieldErrors } from '../schemas/api.js'
import { loginFormSchema } from '../schemas/auth.js'

const inputBase =
  'h-10.5 w-full rounded-input border bg-surface px-3 text-sm text-ink placeholder:text-faint focus:ring-3 focus:outline-none disabled:opacity-60'
const inputOk = 'border-border-strong focus:border-accent focus:ring-accent-soft'
const inputErr = 'border-fault ring-3 ring-fault-soft focus:border-fault focus:ring-fault-soft'

function inputClass(hasError) {
  return `${inputBase} ${hasError ? inputErr : inputOk}`
}

function FieldError({ id, children }) {
  if (!children) return null
  return (
    <p id={id} className="text-xs font-medium text-fault">
      {children}
    </p>
  )
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const result = loginFormSchema.safeParse({ email, password })
    if (!result.success) {
      setFieldErrors(toFieldErrors(result.error))
      return
    }

    setFieldErrors({})
    setSubmitting(true)
    try {
      const session = await login(result.data)
      saveSession(session)
      navigate(getPostLoginPath(searchParams.get('redirectTo')), { replace: true })
    } catch (error) {
      if (error.code === 'VALIDATION_FAILED') {
        // Server-side rules we don't mirror client-side; show them under the field.
        setFieldErrors(
          Object.fromEntries(Object.entries(error.details).map(([k, v]) => [k, String(v)])),
        )
      } else {
        setFormError(error.message)
      }
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-wrap bg-bg">
      <AuthHero />

      <main className="flex flex-[999_1_560px] items-center justify-center px-10 py-18">
        <section
          aria-labelledby="login-heading"
          className="flex w-105 max-w-full flex-col gap-5 rounded-2xl border border-border bg-surface p-8 shadow-e2"
        >
          <div className="flex flex-col gap-1.5">
            <h1
              id="login-heading"
              className="text-xl leading-tight font-semibold tracking-[-0.015em]"
            >
              Sign in
            </h1>
            <p className="text-small text-muted">Welcome back.</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-fault/30 bg-fault-soft px-4 py-3 text-control font-medium text-fault"
              >
                {formError}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-email" className="text-small font-semibold text-ink-2">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                className={inputClass(fieldErrors.email)}
              />
              <FieldError id="login-email-error">{fieldErrors.email}</FieldError>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="login-password" className="text-small font-semibold text-ink-2">
                Password
              </label>
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                className={inputClass(fieldErrors.password)}
              />
              <FieldError id="login-password-error">{fieldErrors.password}</FieldError>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-xl border border-accent bg-accent px-5 text-[15px] font-semibold text-accent-ink hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="text-center text-small text-muted">
            New here?{' '}
            <Link to="/register" className="font-semibold text-accent hover:text-accent-hover">
              Create an account
            </Link>
          </p>
        </section>
      </main>
    </div>
  )
}
