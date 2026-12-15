import { useEffect, useRef, useState } from 'react'
import { LOAD_PARAM } from '../../lib/devices.js'
import { detailsToFieldErrors, toFieldErrors } from '../../schemas/api.js'
import { addDeviceFormSchema } from '../../schemas/devices.js'
import FormAlert from '../ui/FormAlert.jsx'
import Icon from '../ui/Icon.jsx'
import TextField from '../ui/TextField.jsx'
import { buttonClass } from '../ui/styles.js'
import VendorKindPicker from './VendorKindPicker.jsx'

// "Add a device" modal (design: Devices + Add device modal): vendor → kind → details.
// A native <dialog>, so focus is trapped and Escape closes it. Mount it to open it.
// `onSubmit(body)` sends POST /homes/{id}/devices and resolves with the new device;
// field errors (ours or the backend's VALIDATION_FAILED) show under each field.

const EMPTY = { vendor: '', kind: '', name: '', roomId: '', load: '' }

const SELECT =
  'h-10.5 w-full cursor-pointer rounded-input border bg-surface px-3 text-sm text-ink focus:border-accent focus:ring-3 focus:ring-accent-soft focus:outline-none'

function toRequest({ vendor, kind, name, roomId, load }) {
  const param = LOAD_PARAM[kind]
  const body = { vendor, kind, name, roomId }
  if (param && load) body.params = { [param]: load }
  return body
}

export default function AddDeviceModal({ vendors, floors, onSubmit, onClose }) {
  const dialogRef = useRef(null)
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)

  // Open as a modal on mount (the DOM API is the only way to get the top layer). No cleanup:
  // unmounting removes it, and calling close() would fire onClose (StrictMode re-runs this).
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog.open) dialog.showModal()
  }, [])

  const update = (patch) => setForm((f) => ({ ...f, ...patch }))

  function pickVendor(v) {
    // Keep the kind only if the new vendor makes it.
    const keepKind = v.kinds.some((k) => k.kind === form.kind && k.offered)
    update({ vendor: v.vendor, kind: keepKind ? form.kind : '' })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const result = addDeviceFormSchema.safeParse(form)
    if (!result.success) {
      setErrors(toFieldErrors(result.error))
      return
    }
    setErrors({})
    setFormError(null)
    setSaving(true)
    try {
      await onSubmit(toRequest(result.data))
    } catch (error) {
      setSaving(false)
      if (error.code === 'VALIDATION_FAILED' && error.details) setErrors(detailsToFieldErrors(error.details))
      else setFormError(error.message)
    }
  }

  const loadParam = LOAD_PARAM[form.kind]
  const steps = [form.vendor, form.kind, form.name.trim() && form.roomId]
  const submitLabel = form.name.trim() ? `Add ${form.name.trim()}` : 'Add device'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="add-device-title"
      onClose={onClose}
      className="m-auto mt-18 w-140 max-w-[calc(100vw-3rem)] rounded-[20px] border border-border bg-surface p-0 text-ink shadow-e3 backdrop:bg-black/45"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col">
        <div className="flex items-start justify-between gap-4 px-6 pt-5.5 pb-1">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
              Vendor → Kind → Details
            </span>
            <h2 id="add-device-title" className="text-xl font-[650] tracking-[-0.015em]">
              Add a device
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid size-10 cursor-pointer place-items-center rounded-input text-ink-2 hover:bg-surface-2"
          >
            <Icon name="x" />
          </button>
        </div>

        <div className="flex flex-col gap-4.5 px-6 py-4.5">
          <div className="flex gap-2" aria-hidden="true">
            {steps.map((done, i) => (
              <div key={i} className={`h-1 flex-1 rounded-sm ${done ? 'bg-accent' : 'bg-surface-3'}`} />
            ))}
          </div>

          <FormAlert>{formError}</FormAlert>

          <VendorKindPicker
            vendors={vendors}
            vendor={form.vendor}
            kind={form.kind}
            errors={errors}
            onVendor={pickVendor}
            onKind={(kind) => update({ kind })}
          />

          <div className="h-px bg-border" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              id="add-device-name"
              label="Name"
              value={form.name}
              onChange={(event) => update({ name: event.target.value })}
              placeholder="e.g. Kitchen AC"
              maxLength={60}
              error={errors.name}
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="add-device-room" className="text-small font-semibold text-ink-2">
                Room
              </label>
              <select
                id="add-device-room"
                value={form.roomId}
                onChange={(event) => update({ roomId: event.target.value })}
                aria-invalid={Boolean(errors.roomId)}
                aria-describedby={errors.roomId ? 'add-device-room-error' : undefined}
                className={`${SELECT} ${errors.roomId ? 'border-fault' : 'border-border-strong'}`}
              >
                <option value="">Choose a room</option>
                {floors.map((floor) => (
                  <optgroup key={floor.id} label={floor.name}>
                    {floor.rooms.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name} · {floor.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {errors.roomId && (
                <p id="add-device-room-error" className="text-xs font-medium text-fault">
                  {errors.roomId}
                </p>
              )}
            </div>
          </div>

          {loadParam && (
            <div className="max-w-55">
              <TextField
                id="add-device-load"
                label="Rated load in W (optional)"
                inputMode="numeric"
                value={form.load}
                onChange={(event) => update({ load: event.target.value })}
                describedBy="add-device-load-hint"
                error={errors.load}
              >
                <p id="add-device-load-hint" className="text-xs text-muted">
                  Used to estimate consumption before live readings arrive.
                </p>
              </TextField>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2.5 border-t border-border px-6 py-4">
          <button type="button" className={buttonClass({ variant: 'ghost' })} onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className={buttonClass({ variant: 'primary' })} disabled={saving}>
            {saving ? 'Adding…' : submitLabel}
          </button>
        </div>
      </form>
    </dialog>
  )
}
