import { useState } from 'react'
import { detailsToFieldErrors, toFieldErrors } from '../../schemas/api.js'
import { createHouseholdFormSchema } from '../../schemas/household.js'
import FormAlert from '../ui/FormAlert.jsx'
import Icon from '../ui/Icon.jsx'
import TextField from '../ui/TextField.jsx'
import { buttonClass, CARD } from '../ui/styles.js'

// Create a household (design: Household switcher + create › Create a household): a name and an
// optional first floor. `onCreate({ name, firstFloor })` does the requests; a failure it throws
// shows here (backend field errors under the fields). Cancel clears the form.

const EMPTY = { name: '', firstFloor: '' }

export default function CreateHouseholdForm({ onCreate }) {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  const update = (field) => (event) => setValues((v) => ({ ...v, [field]: event.target.value }))

  function reset() {
    setValues(EMPTY)
    setErrors({})
    setFormError(null)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const result = createHouseholdFormSchema.safeParse(values)
    if (!result.success) {
      setErrors(toFieldErrors(result.error))
      return
    }
    setErrors({})
    setFormError(null)
    setSaving(true)
    try {
      await onCreate(result.data)
      reset()
    } catch (err) {
      if (err.code === 'VALIDATION_FAILED' && err.details) setErrors(detailsToFieldErrors(err.details))
      else setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const isEmpty = values.name === '' && values.firstFloor === ''

  return (
    <section className={`${CARD} max-w-160`} aria-labelledby="create-household-heading">
      <div className="border-b border-border px-5 py-4">
        <h2 id="create-household-heading" className="text-base font-[650]">
          Create a household
        </h2>
        <p className="text-small text-muted">You’ll be its owner. Invite others afterwards.</p>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col gap-4 p-5">
          <FormAlert>{formError}</FormAlert>
          <TextField
            id="household-new-name"
            label="Name"
            placeholder="e.g. Zamalek Studio"
            value={values.name}
            onChange={update('name')}
            maxLength={80}
            error={errors.name}
          />
          <TextField
            id="household-first-floor"
            label="First floor (optional)"
            placeholder="e.g. Ground floor"
            value={values.firstFloor}
            onChange={update('firstFloor')}
            maxLength={60}
            error={errors.firstFloor}
          />
        </div>
        <div className="flex justify-end gap-2.5 border-t border-border px-5 py-4">
          <button type="button" className={buttonClass({ variant: 'ghost' })} onClick={reset} disabled={saving || isEmpty}>
            Cancel
          </button>
          <button type="submit" className={buttonClass({ variant: 'primary' })} disabled={saving}>
            <Icon name="plus" size={16} />
            {saving ? 'Creating…' : 'Create household'}
          </button>
        </div>
      </form>
    </section>
  )
}
