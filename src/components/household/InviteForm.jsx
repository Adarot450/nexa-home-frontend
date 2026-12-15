import { useState } from 'react'
import { ROLE_OPTIONS } from '../../lib/members.js'
import { detailsToFieldErrors, toFieldErrors } from '../../schemas/api.js'
import { inviteFormSchema } from '../../schemas/household.js'
import FormAlert from '../ui/FormAlert.jsx'
import Icon from '../ui/Icon.jsx'
import Segmented from '../ui/Segmented.jsx'
import { buttonClass } from '../ui/styles.js'

// "Invite by email" under the members table (design: Household › Members). The backend adds
// an existing account straight away, so there's no pending invite. `onInvite(email, role)`
// sends the request; its errors show here.

export default function InviteForm({ onInvite }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('MEMBER')
  const [error, setError] = useState(null)
  const [formError, setFormError] = useState(null)
  const [sending, setSending] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const result = inviteFormSchema.safeParse({ email, role })
    if (!result.success) {
      setError(toFieldErrors(result.error).email)
      return
    }
    setError(null)
    setFormError(null)
    setSending(true)
    try {
      await onInvite(result.data.email, result.data.role)
      setEmail('')
    } catch (err) {
      if (err.code === 'VALIDATION_FAILED' && err.details) setError(detailsToFieldErrors(err.details).email)
      else if (err.code === 'NOT_FOUND') setError('No Nexa Home account uses this email. Ask them to sign up first.')
      else if (err.code === 'ALREADY_MEMBER') setError(err.message)
      else setFormError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-2.5 p-5">
      <label htmlFor="invite-email" className="text-small font-semibold text-ink-2">
        Invite by email
      </label>
      <FormAlert>{formError}</FormAlert>
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-0 flex-[1_1_260px]">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
            <Icon name="mail" size={16} />
          </span>
          <input
            id="invite-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'invite-email-error' : 'invite-email-hint'}
            className={`h-10 w-full rounded-input border bg-surface pr-3 pl-9 text-control text-ink placeholder:text-faint focus:ring-3 focus:outline-none ${
              error
                ? 'border-fault ring-3 ring-fault-soft focus:ring-fault-soft'
                : 'border-border-strong focus:border-accent focus:ring-accent-soft'
            }`}
          />
        </div>
        <Segmented label="Role" options={ROLE_OPTIONS} value={role} onChange={setRole} />
        <button type="submit" className={buttonClass({ variant: 'primary' })} disabled={sending}>
          {sending ? 'Adding…' : 'Send invite'}
        </button>
      </div>
      {error ? (
        <p id="invite-email-error" className="text-xs font-medium text-fault">
          {error}
        </p>
      ) : (
        <p id="invite-email-hint" className="text-caption text-muted">
          They need a Nexa Home account. They’re added straight away; a new guest starts with no rooms.
        </p>
      )}
    </form>
  )
}
