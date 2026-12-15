import { useState } from 'react'
import { detailsToFieldErrors, toFieldErrors } from '../../schemas/api.js'
import FormAlert from '../ui/FormAlert.jsx'
import TextField from '../ui/TextField.jsx'
import { buttonClass } from '../ui/styles.js'

// Inline "name it" form in a dashed box (design: Rooms & groups › New room on Floor 2).
// Used for new floors and new rooms. `onSubmit(name)` sends the request; a rejection shows
// the backend's message, or its VALIDATION_FAILED details under the field.

export default function NameForm({ id, label, submitLabel, schema, onSubmit, onCancel }) {
  const [name, setName] = useState('')
  const [error, setError] = useState(null)
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const result = schema.safeParse({ name })
    if (!result.success) {
      setError(toFieldErrors(result.error).name)
      return
    }
    setError(null)
    setFormError(null)
    setSaving(true)
    try {
      await onSubmit(result.data.name)
    } catch (err) {
      setSaving(false)
      if (err.code === 'VALIDATION_FAILED' && err.details) setError(detailsToFieldErrors(err.details).name)
      else setFormError(err.message)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-2.5 rounded-xl border border-dashed border-border-strong p-3"
    >
      <FormAlert>{formError}</FormAlert>
      <TextField
        id={id}
        label={label}
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={60}
        autoFocus
        error={error}
      />
      <div className="flex gap-2">
        <button type="submit" className={buttonClass({ variant: 'primary', size: 'sm' })} disabled={saving}>
          {saving ? 'Adding…' : submitLabel}
        </button>
        <button type="button" className={buttonClass({ variant: 'ghost', size: 'sm' })} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
