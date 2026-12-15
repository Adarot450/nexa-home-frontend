import { useEffect, useRef } from 'react'
import { buttonClass } from '../ui/styles.js'

// Inline "are you sure" step for deleting a floor, room or group: a question, what happens,
// and Keep / <confirmLabel>. Keep gets focus, so Enter never deletes by accident.

export default function ConfirmBox({ title, detail, confirmLabel, busy, onConfirm, onCancel, className = '' }) {
  const keepRef = useRef(null)
  useEffect(() => keepRef.current?.focus(), [])
  return (
    <div
      role="group"
      aria-label={title}
      className={`flex flex-col gap-2.5 rounded-xl border border-dashed border-critical/60 bg-critical-soft p-3 ${className}`}
    >
      <div className="flex flex-col gap-0.5">
        <p className="text-small font-semibold">{title}</p>
        {detail && <p className="text-small text-ink-2">{detail}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" ref={keepRef} className={buttonClass({ size: 'sm' })} onClick={onCancel}>
          Keep
        </button>
        <button type="button" className={buttonClass({ variant: 'dangerSolid', size: 'sm' })} disabled={busy} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </div>
  )
}
