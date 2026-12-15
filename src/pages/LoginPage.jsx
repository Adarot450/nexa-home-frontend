import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import AuthCard from '../components/auth/AuthCard.jsx'
import AuthSwitchLink from '../components/auth/AuthSwitchLink.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import PasswordField from '../components/ui/PasswordField.jsx'
import SubmitButton from '../components/ui/SubmitButton.jsx'
import TextField from '../components/ui/TextField.jsx'
import { getPostLoginPath, login, saveSession } from '../lib/auth.js'
import { detailsToFieldErrors, toFieldErrors } from '../schemas/api.js'
import { loginFormSchema } from '../schemas/auth.js'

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
        setFieldErrors(detailsToFieldErrors(error.details))
      } else {
        setFormError(error.message)
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Sign in"
      subtitle="Welcome back."
      footer={
        <>
          New here?{' '}
          <AuthSwitchLink to="/register">Create an account</AuthSwitchLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <FormAlert>{formError}</FormAlert>

        <TextField
          id="login-email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={submitting}
          error={fieldErrors.email}
        />

        <PasswordField
          id="login-password"
          label="Password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={submitting}
          error={fieldErrors.password}
        />

        <SubmitButton disabled={submitting}>
          {submitting ? 'Signing in…' : 'Sign in'}
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
