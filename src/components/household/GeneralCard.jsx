import { useState } from 'react'
import { detailsToFieldErrors, toFieldErrors } from '../../schemas/api.js'
import { householdNameFormSchema } from '../../schemas/household.js'
import FormAlert from '../ui/FormAlert.jsx'
import TextField from '../ui/TextField.jsx'
import { buttonClass, CARD } from '../ui/styles.js'

// General settings (design: Household › General): the household's name. Owners rename it
// (`onRename(name)`); members see it read-only. The parent keys this by the saved name.

export default function GeneralCard({ name, canEdit, onRename }) {
  const [value, setValue] = useState(name)
  const [error, setError] = useState(null)
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    const result = householdNameFormSchema.safeParse({ name: value })
    if (!result.success) {
      setError(toFieldErrors(result.error).name)
      return
    }
    setError(null)
    setFormError(null)
    setSaving(true)
    try {
      await onRename(result.data.name)
    } catch (err) {
      if (err.code === 'VALIDATION_FAILED' && err.details) setError(detailsToFieldErrors(err.details).name)
      else setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className={CARD} aria-labelledby="general-heading">
      <div className="border-b border-border px-5 py-4">
        <h2 id="general-heading" className="text-base font-[650]">
          General
        </h2>
      </div>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5 p-5">
        <FormAlert>{formError}</FormAlert>
        <TextField
          id="household-name"
          label="Household name"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={80}
          disabled={!canEdit}
          error={error}
        />
        {canEdit && (
          <button
            type="submit"
            className={`${buttonClass()} self-start`}
            disabled={saving || value.trim() === name}
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        )}
      </form>
    </section>
  )
}
