import { useState } from 'react'
import Icon from './Icon.jsx'
import { buttonClass } from './styles.js'

// Delete button with an inline confirm step ("Delete Movie night? Keep / Delete scene").
// `noun` names what is deleted ("scene", "rule").
export default function ConfirmDelete({ name, noun, busy, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  if (!confirming) {
    return (
      <button type="button" className={buttonClass({ variant: 'danger', size: 'sm' })} onClick={() => setConfirming(true)}>
        <Icon name="trash" size={14} />
        Delete
      </button>
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm delete">
      <span className="text-small font-medium">Delete {name}?</span>
      <button type="button" className={buttonClass({ size: 'sm' })} onClick={() => setConfirming(false)}>
        Keep
      </button>
      <button type="button" className={buttonClass({ variant: 'dangerSolid', size: 'sm' })} disabled={busy} onClick={onDelete}>
        Delete {noun}
      </button>
    </div>
  )
}
