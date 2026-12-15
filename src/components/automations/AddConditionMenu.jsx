import { useCallback, useId, useRef, useState } from 'react'
import { useDismiss } from '../../hooks/useDismiss.js'
import { CONDITION_TYPES } from '../../lib/automations.js'
import Icon from '../ui/Icon.jsx'
import { buttonClass } from '../ui/styles.js'

// Rule editor › IF › "Add condition": a menu of condition types. A `single` type already in the
// rule (time range, total power) shows as already added. `used` = the types in the rule.
export default function AddConditionMenu({ used, onAdd }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(rootRef, open, close)

  function add(type) {
    onAdd(type)
    setOpen(false)
  }

  return (
    <div ref={rootRef} className="relative self-start">
      <button
        type="button"
        className={`${buttonClass({ size: 'sm' })} border-dashed`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <Icon name="plus" size={14} />
        Add condition
      </button>
      {open && (
        <ul
          id={menuId}
          aria-label="Condition types"
          className="absolute top-full left-0 z-10 mt-1.5 flex w-75 flex-col rounded-card border border-border bg-surface p-1.5 shadow-e3"
        >
          {CONDITION_TYPES.map((option) => {
            const taken = option.single && used.includes(option.type)
            return (
              <li key={option.type}>
                <button
                  type="button"
                  disabled={taken}
                  onClick={() => add(option.type)}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-input px-3 py-2.5 text-left hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"
                >
                  <Icon name={option.icon} size={16} className="text-muted" />
                  <span className="min-w-0">
                    <span className="block text-small font-semibold">{option.label}</span>
                    <span className="block text-caption text-muted">{taken ? 'already added' : option.hint}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
