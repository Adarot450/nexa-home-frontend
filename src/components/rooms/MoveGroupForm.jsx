import { useState } from 'react'
import FormAlert from '../ui/FormAlert.jsx'
import { buttonClass } from '../ui/styles.js'

// Group options › Move: put `group` inside another group of the room, or at the room's top level.
// `parents` is the groups it can go in (parentOptions). `onSubmit(parentGroupId)` sends the
// request, null for the top level; a rejection shows the backend's message.

export default function MoveGroupForm({ group, room, parents, onSubmit, onCancel }) {
  const current = group.parentGroupId ?? ''
  // '' is the room's top level.
  const [parentId, setParentId] = useState(current)
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const selectId = `move-${group.id}`

  async function handleSubmit(event) {
    event.preventDefault()
    if (parentId === current) {
      onCancel()
      return
    }
    setFormError(null)
    setSaving(true)
    try {
      await onSubmit(parentId || null)
    } catch (error) {
      setSaving(false)
      setFormError(error.message)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-2.5 rounded-xl border border-dashed border-border-strong p-3"
    >
      <FormAlert>{formError}</FormAlert>
      <label htmlFor={selectId} className="text-small font-semibold text-ink-2">
        Move {group.name} to
      </label>
      <select
        id={selectId}
        value={parentId}
        onChange={(event) => setParentId(event.target.value)}
        autoFocus
        className="h-10 w-full cursor-pointer rounded-input border border-border-strong bg-surface px-3 text-control text-ink focus:border-accent focus:ring-3 focus:ring-accent-soft focus:outline-none"
      >
        <option value="">{room.name} (not in a group)</option>
        {parents.map((parent) => (
          <option key={parent.id} value={parent.id}>
            {parent.name}
          </option>
        ))}
      </select>
      <div className="flex gap-2">
        <button type="submit" className={buttonClass({ variant: 'primary', size: 'sm' })} disabled={saving}>
          {saving ? 'Moving…' : 'Move'}
        </button>
        <button type="button" className={buttonClass({ variant: 'ghost', size: 'sm' })} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
