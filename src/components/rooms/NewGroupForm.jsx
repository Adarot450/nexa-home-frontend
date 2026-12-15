import { useState } from 'react'
import { detailsToFieldErrors, toFieldErrors } from '../../schemas/api.js'
import { groupFormSchema } from '../../schemas/rooms.js'
import FormAlert from '../ui/FormAlert.jsx'
import TextField from '../ui/TextField.jsx'
import { buttonClass } from '../ui/styles.js'
import DeviceChecklist from './DeviceChecklist.jsx'

// Rooms & groups › New group: a name and the devices to put in it (at least one). Only
// ungrouped devices can be picked (a device is in at most one group).
// With `parent` (a group) it is Group options › Add subgroup: the new group goes inside that one.
// `onSubmit(body)` sends POST /homes/{id}/rooms/{roomId}/groups.

export default function NewGroupForm({ parent, devices, onSubmit, onCancel }) {
  const [form, setForm] = useState({ name: '', deviceIds: [] })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  // Several of these can be open at once (one per group).
  const formId = parent ? `new-subgroup-${parent.id}` : 'new-group'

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
      aria-labelledby={`${formId}-title`}
      className="flex flex-col gap-3.5 rounded-[14px] border-[1.5px] border-accent p-4 ring-4 ring-accent-soft"
    >
      <h3 id={`${formId}-title`} className="text-sm font-semibold">
        {parent ? `New subgroup in ${parent.name}` : 'New group'}
      </h3>
      <FormAlert>{formError}</FormAlert>
      <TextField
        id={`${formId}-name`}
        label="Name"
        value={form.name}
        onChange={(event) => setForm((f) => ({ ...f, name: event.target.value }))}
        maxLength={60}
        autoFocus
        error={errors.name}
      />
      <DeviceChecklist
        id={`${formId}-devices`}
        devices={devices}
        selected={form.deviceIds}
        onToggle={toggleDevice}
        error={errors.deviceIds}
        emptyText="Every device in this room is already in a group."
      />
      <div className="flex gap-2">
        <button type="submit" className={buttonClass({ variant: 'primary', size: 'sm' })} disabled={saving}>
          {saving ? 'Creating…' : parent ? 'Create subgroup' : 'Create group'}
        </button>
        <button type="button" className={buttonClass({ variant: 'ghost', size: 'sm' })} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
