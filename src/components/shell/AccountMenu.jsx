import { useCallback, useId, useRef, useState } from 'react'
import { useDismiss } from '../../hooks/useDismiss.js'
import Avatar from '../ui/Avatar.jsx'
import Icon from '../ui/Icon.jsx'

// Avatar button in the top bar. Opens a small menu with who's signed in and "Sign out".
// Closes on a click outside, on Escape, and after choosing an item.

export default function AccountMenu({ user, role, onSignOut }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(rootRef, open, close)

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className="flex cursor-pointer items-center gap-2 rounded-input p-1 hover:bg-surface-2"
        aria-label={`Account menu for ${user.name}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((isOpen) => !isOpen)}
      >
        <Avatar name={user.name} role={role} size="sm" />
        <Icon name="chev-down" size={14} className="text-muted" />
      </button>

      {open && (
        <div
          id={menuId}
          className="absolute top-full right-0 z-20 mt-2 flex w-64 flex-col rounded-2xl border border-border bg-surface p-1.5 shadow-e3"
        >
          <div className="flex flex-col gap-0.5 px-3 py-2.5">
            <span className="truncate text-control font-semibold">{user.name}</span>
            <span className="truncate text-small text-muted">{user.email}</span>
          </div>
          <div className="my-1 h-px bg-border" />
          <button
            type="button"
            className="flex h-10 cursor-pointer items-center gap-3 rounded-input px-3 text-control font-medium text-ink-2 hover:bg-surface-2 hover:text-ink"
            onClick={() => {
              close()
              onSignOut()
            }}
          >
            <Icon name="logout" size={16} />
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
