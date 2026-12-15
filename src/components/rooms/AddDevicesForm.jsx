import { useState } from 'react'
import { detailsToFieldErrors, toFieldErrors } from '../../schemas/api.js'
import { groupDevicesFormSchema } from '../../schemas/rooms.js'
import FormAlert from '../ui/FormAlert.jsx'
import { buttonClass } from '../ui/styles.js'
import DeviceChecklist from './DeviceChecklist.jsx'

// Group options › Add devices: pick ungrouped devices of the room to add to `group`.
// `onSubmit(deviceIds)` sends the request; a rejection shows the backend's message.

export default function AddDevicesForm({ group, devices, onSubmit, onCancel }) {
  const [deviceIds, setDeviceIds] = useState([])
  const [error, setError] = useState(null)
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const formId = `add-to-${group.id}`

  const toggle = (id) => setDeviceIds((ids) => (ids.includes(id) ? ids.filter((d) => d !== id) : [...ids, id]))

  async function handleSubmit(event) {
    event.preventDefault()
    const result = groupDevicesFormSchema.safeParse({ deviceIds })
    if (!result.success) {
      setError(toFieldErrors(result.error).deviceIds)
      return
    }
    setError(null)
    setFormError(null)
    setSaving(true)
    try {
      await onSubmit(result.data.deviceIds)
    } catch (err) {
      setSaving(false)
      if (err.code === 'VALIDATION_FAILED' && err.details) setError(detailsToFieldErrors(err.details).deviceIds)
      else setFormError(err.message)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={`${formId}-title`}
      className="flex flex-col gap-3 border-t border-border bg-accent-soft/40 py-3.5 pr-4 pl-11"
    >
      <h4 id={`${formId}-title`} className="text-small font-semibold">
        Add devices to {group.name}
      </h4>
      <FormAlert>{formError}</FormAlert>
      <DeviceChecklist
        id={`${formId}-devices`}
        devices={devices}
        selected={deviceIds}
        onToggle={toggle}
        error={error}
        emptyText="Every device in this room is already in a group."
      />
      <div className="flex gap-2">
        <button type="submit" className={buttonClass({ variant: 'primary', size: 'sm' })} disabled={saving}>
          {saving ? 'Adding…' : 'Add to group'}
        </button>
        <button type="button" className={buttonClass({ variant: 'ghost', size: 'sm' })} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
