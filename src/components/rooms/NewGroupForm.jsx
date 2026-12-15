import { useState } from 'react'
import { detailsToFieldErrors, toFieldErrors } from '../../schemas/api.js'
import { groupFormSchema } from '../../schemas/rooms.js'
import FormAlert from '../ui/FormAlert.jsx'
import Icon from '../ui/Icon.jsx'
import TextField from '../ui/TextField.jsx'
import { buttonClass } from '../ui/styles.js'

// Rooms & groups › New group: a name and the devices to put in it (at least one). Only
// ungrouped devices can be picked (a device is in at most one group).
// `onSubmit(body)` sends POST /homes/{id}/rooms/{roomId}/groups.

export default function NewGroupForm({ devices, onSubmit, onCancel }) {
  const [form, setForm] = useState({ name: '', deviceIds: [] })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  const toggleDevice = (id) =>
    setForm((f) => ({
      ...f,
      deviceIds: f.deviceIds.includes(id) ? f.deviceIds.filter((d) => d !== id) : [...f.deviceIds, id],
    }))

  async function handleSubmit(event) {
    event.preventDefault()
    const result = groupFormSchema.safeParse(form)
    if (!result.success) {
      setErrors(toFieldErrors(result.error))
      return
    }
    setErrors({})
    setFormError(null)
    setSaving(true)
    try {
      await onSubmit(result.data)
    } catch (error) {
      setSaving(false)
      if (error.code === 'VALIDATION_FAILED' && error.details) setErrors(detailsToFieldErrors(error.details))
      else setFormError(error.message)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="new-group-title"
      className="flex flex-col gap-3.5 rounded-[14px] border-[1.5px] border-accent p-4 ring-4 ring-accent-soft"
    >
      <h3 id="new-group-title" className="text-sm font-semibold">
        New group
      </h3>
      <FormAlert>{formError}</FormAlert>
      <TextField
        id="new-group-name"
        label="Name"
        value={form.name}
        onChange={(event) => setForm((f) => ({ ...f, name: event.target.value }))}
        maxLength={60}
        autoFocus
        error={errors.name}
      />
      <fieldset className="flex flex-col gap-1.5" aria-describedby={errors.deviceIds ? 'new-group-devices-error' : undefined}>
        <legend className="mb-1.5 text-small font-semibold text-ink-2">Devices</legend>
        {devices.length === 0 ? (
          <p className="text-small text-muted">Every device in this room is already in a group.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {devices.map((device) => {
              const checked = form.deviceIds.includes(device.id)
              return (
                <label
                  key={device.id}
                  className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-input border px-3 text-small font-medium has-focus-visible:outline-2 has-focus-visible:outline-accent ${
                    checked ? 'border-accent bg-accent-soft' : 'border-border-strong bg-surface hover:bg-surface-2'
                  }`}
                >
                  <input type="checkbox" className="sr-only" checked={checked} onChange={() => toggleDevice(device.id)} />
                  <span
                    className={`grid size-4.5 place-items-center rounded-[5px] border ${
                      checked ? 'border-accent bg-accent text-accent-ink' : 'border-border-strong bg-surface'
                    }`}
                    aria-hidden="true"
                  >
                    {checked && <Icon name="check" size={12} />}
                  </span>
                  {device.name}
                </label>
              )
            })}
          </div>
        )}
        {errors.deviceIds && (
          <p id="new-group-devices-error" className="text-xs font-medium text-fault">
            {errors.deviceIds}
          </p>
        )}
      </fieldset>
      <div className="flex gap-2">
        <button type="submit" className={buttonClass({ variant: 'primary', size: 'sm' })} disabled={saving}>
          {saving ? 'Creating…' : 'Create group'}
        </button>
        <button type="button" className={buttonClass({ variant: 'ghost', size: 'sm' })} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
