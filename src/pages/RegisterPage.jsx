import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import AuthLayout from '../components/auth/AuthLayout.jsx'
import AuthSwitchLink from '../components/auth/AuthSwitchLink.jsx'
import PasswordStrength from '../components/auth/PasswordStrength.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import SubmitButton from '../components/ui/SubmitButton.jsx'
import TextField from '../components/ui/TextField.jsx'
import { getPostLoginPath, register, saveSession } from '../lib/auth.js'
import { getPasswordStrength } from '../lib/passwordStrength.js'
import { detailsToFieldErrors, toFieldErrors } from '../schemas/api.js'
import { registerFormSchema } from '../schemas/auth.js'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})

  const strength = getPasswordStrength(password)

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError(null)

    const result = registerFormSchema.safeParse({ name, email, password })
    if (!result.success) {
      setFieldErrors(toFieldErrors(result.error))
      return
    }

    setFieldErrors({})
    setSubmitting(true)
    try {
      const session = await register(result.data)
      saveSession(session)
      navigate(getPostLoginPath(searchParams.get('redirectTo')), { replace: true })
    } catch (error) {
      if (error.code === 'EMAIL_TAKEN') {
        setFieldErrors({ email: 'Already registered' })
        setFormError({
          message: 'An account with this email already exists.',
          offerSignIn: true,
        })
      } else if (error.code === 'VALIDATION_FAILED') {
        // Server-side rules we don't mirror client-side; show them under the field.
        setFieldErrors(detailsToFieldErrors(error.details))
      } else {
        setFormError({ message: error.message })
      }
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create account"
      subtitle="You can create a household or join one by invite."
      footer={
        <>
          Already have an account? <AuthSwitchLink to="/login">Sign in</AuthSwitchLink>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        {formError && (
          <FormAlert>
            {formError.message}
            {formError.offerSignIn && (
              <>
                {' '}
                <AuthSwitchLink to="/login" className="font-semibold underline">
                  Sign in instead?
                </AuthSwitchLink>
              </>
            )}
          </FormAlert>
        )}

        <TextField
          id="register-name"
          label="Full name"
          type="text"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={submitting}
          error={fieldErrors.name}
        />

        <TextField
          id="register-email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={submitting}
          error={fieldErrors.email}
        />

        <TextField
          id="register-password"
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={submitting}
          error={fieldErrors.password}
          describedBy="register-password-hint"
        >
          <PasswordStrength id="register-password-hint" strength={strength} />
        </TextField>

        <SubmitButton disabled={submitting}>
          {submitting ? 'Creating account…' : 'Create account'}
        </SubmitButton>
      </form>
    </AuthLayout>
  )
}
