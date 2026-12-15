import { useState } from 'react'
import { permissionsSummary, toPermissionsForm, toPermissionsRequest, WEEK } from '../../lib/members.js'
import { toFieldErrors } from '../../schemas/api.js'
import { guestPermissionsFormSchema } from '../../schemas/household.js'
import Avatar from '../ui/Avatar.jsx'
import FormAlert from '../ui/FormAlert.jsx'
import Icon from '../ui/Icon.jsx'
import RoleBadge from '../ui/RoleBadge.jsx'
import { buttonClass, CARD } from '../ui/styles.js'

// One guest's permissions (design: Household › Guest permissions): rooms, optional devices in
// those rooms, days and a time window, as the backend's Proxy enforces them. The parent keys
// this by the guest and their saved permissions, so a save or another guest resets the form.
// `onSave(body)` sends the PUT; a rejection shows its message here.

const LABEL = 'text-small font-semibold text-ink-2'
const PILL =
  'inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-small font-semibold has-focus-visible:outline-2 has-focus-visible:outline-accent'
const BOX = 'size-4 flex-none cursor-pointer accent-accent'
const TIME =
  'h-10 w-28 rounded-input border bg-surface px-3 text-control text-ink tabular-nums focus:ring-3 focus:outline-none'

function toggle(list, value) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}

export default function GuestPermissionsCard({ guest, rooms, busy, onSave }) {
  const initial = toPermissionsForm(guest.permissions)
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }))

  async function handleSubmit(event) {
    event.preventDefault()
    const result = guestPermissionsFormSchema.safeParse(form)
    if (!result.success) {
      setErrors(toFieldErrors(result.error))
      return
    }
    setErrors({})
    setFormError(null)
    try {
      await onSave(toPermissionsRequest(result.data, rooms))
    } catch (err) {
      setFormError(err.message)
    }
  }

  const allowedRooms = rooms.filter((r) => form.roomIds.includes(r.id))
  const otherRooms = rooms.filter((r) => !form.roomIds.includes(r.id))
  const timeError = errors.from ?? errors.to

  return (
    <form onSubmit={handleSubmit} noValidate className={CARD} aria-labelledby="guest-heading">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-2.5">
          <Avatar name={guest.name} role="GUEST" size="sm" />
          <div>
            <h2 id="guest-heading" className="text-base font-[650]">
              Guest permissions · {guest.name}
            </h2>
            <p className="text-caption text-muted">Guests can only control what you allow, when you allow it</p>
          </div>
        </div>
        <RoleBadge role="GUEST" />
      </div>

      <div className="flex flex-col gap-5.5 p-5">
        <FormAlert>{formError}</FormAlert>

        <fieldset className="flex flex-col gap-2">
          <legend className={`${LABEL} mb-2`}>Allowed rooms</legend>
          <div className="flex flex-wrap gap-2.5">
            {rooms.map((room) => {
              const on = form.roomIds.includes(room.id)
              return (
                <label key={room.id} className={`${PILL} ${on ? 'border-accent bg-accent-soft text-ink' : 'border-border-strong bg-surface text-ink-2'}`}>
                  <input type="checkbox" className={BOX} checked={on} onChange={() => set('roomIds', toggle(form.roomIds, room.id))} />
                  {room.name}
                </label>
              )
            })}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className={`${LABEL} mb-2`}>
            Devices{' '}
            <span className="font-medium text-muted">
              (optional — leave all unticked to allow every device in the allowed rooms)
            </span>
          </legend>
          <div className="grid grid-cols-1 gap-x-5 gap-y-2 rounded-xl border border-border p-3.5 sm:grid-cols-2">
            {allowedRooms.flatMap((room) =>
              room.devices.map((device) => (
                <label key={device.id} className="flex cursor-pointer items-center gap-2 text-small">
                  <input
                    type="checkbox"
                    className={BOX}
                    checked={form.deviceIds.includes(device.id)}
                    onChange={() => set('deviceIds', toggle(form.deviceIds, device.id))}
                  />
                  {device.name}
                  <span className="text-caption text-muted">· {room.name}</span>
                </label>
              )),
            )}
            {otherRooms.map((room) => (
              <span key={room.id} className="flex items-center gap-2 text-small text-muted">
                <Icon name="lock" size={14} />
                {room.name} devices — room not allowed
              </span>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className={`${LABEL} mb-2`}>Days of the week</legend>
          <div className="flex flex-wrap gap-1.5">
            {WEEK.map((day) => {
              const on = form.days.includes(day.value)
              return (
                <button
                  key={day.value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => set('days', toggle(form.days, day.value))}
                  className={`h-9 w-12 cursor-pointer rounded-lg border text-small font-semibold focus-visible:outline-2 focus-visible:outline-accent ${
                    on ? 'border-accent bg-accent text-accent-ink' : 'border-border-strong bg-surface text-ink-2 hover:bg-surface-2'
                  }`}
                >
                  {day.label}
                </button>
              )
            })}
          </div>
          <span className="text-caption text-muted">None selected = every day</span>
        </fieldset>

        <fieldset className="flex flex-col gap-2">
          <legend className={`${LABEL} mb-2`}>Time window</legend>
          <div className="flex flex-wrap items-center gap-2.5">
            {['from', 'to'].map((field, i) => (
              <span key={field} className="contents">
                {i === 1 && <span className="text-muted">to</span>}
                <input
                  type="time"
                  aria-label={field === 'from' ? 'From' : 'To'}
                  value={form[field]}
                  onChange={(event) => set(field, event.target.value)}
                  aria-invalid={Boolean(timeError)}
                  className={`${TIME} ${timeError ? 'border-fault ring-3 ring-fault-soft' : 'border-border-strong focus:border-accent focus:ring-accent-soft'}`}
                />
              </span>
            ))}
            <button
              type="button"
              className={buttonClass({ variant: 'ghost', size: 'sm' })}
              onClick={() => setForm((f) => ({ ...f, from: '', to: '' }))}
            >
              Clear
            </button>
          </div>
          {timeError ? (
            <p className="text-xs font-medium text-fault">{timeError}</p>
          ) : (
            <span className="text-caption text-muted">Empty = all day · Cairo time</span>
          )}
        </fieldset>

        <div className="flex items-start gap-2.5 rounded-xl bg-surface-2 px-3.5 py-3">
          <Icon name="eye" size={16} className="mt-0.5 flex-none text-muted" />
          <p className="text-small" aria-live="polite">
            {permissionsSummary(guest.name, form, rooms)} No energy screens, can’t act on alerts.
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-2.5 border-t border-border px-5 py-4">
        <button type="button" className={buttonClass({ variant: 'ghost' })} onClick={() => { setForm(initial); setErrors({}); setFormError(null) }}>
          Discard
        </button>
        <button type="submit" className={buttonClass({ variant: 'primary' })} disabled={busy}>
          Save permissions
        </button>
      </div>
    </form>
  )
}
