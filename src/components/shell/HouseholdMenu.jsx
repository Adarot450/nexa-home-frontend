import { useCallback, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useDismiss } from '../../hooks/useDismiss.js'
import { initials } from '../../lib/initials.js'
import Icon from '../ui/Icon.jsx'
import RoleBadge from '../ui/RoleBadge.jsx'

// Household chip in the top bar (design: "Household switcher"). Opens a popover listing
// all the user's households; picking one makes it the current household.

// Household marks: owner households use the accent, others their role's colour.
const HOUSEHOLD_TINT = {
  OWNER: 'bg-accent-soft text-accent',
  MEMBER: 'bg-member-soft text-member',
  GUEST: 'bg-guest-soft text-guest',
}

function HouseholdMark({ household, tint = HOUSEHOLD_TINT.OWNER }) {
  return (
    <span
      className={`grid size-7.5 flex-none place-items-center rounded-lg text-xs font-bold ${tint}`}
      aria-hidden="true"
    >
      {initials(household.name)}
    </span>
  )
}

function memberLabel(count) {
  return `${count} ${count === 1 ? 'member' : 'members'}`
}

export default function HouseholdMenu({ households, current, onSelect }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(rootRef, open, close)

  if (!current) {
    return (
      <Link
        to="/households"
        className="flex h-10.5 items-center rounded-xl border border-border px-3 text-control font-semibold text-accent hover:bg-surface-2"
      >
        Create or join a household
      </Link>
    )
  }

  return (
    <div ref={rootRef} className="relative min-w-0">
      <button
        type="button"
        aria-label={`Switch household, current: ${current.name}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className="flex h-10.5 max-w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-surface pr-2.5 pl-1.5 text-left hover:bg-surface-2"
      >
        <HouseholdMark household={current} />
        <span className="flex min-w-0 flex-col leading-[1.15]">
          <span className="text-caption font-medium text-muted">Household</span>
          <span className="truncate text-sm font-[650] text-ink">{current.name}</span>
        </span>
        <RoleBadge role={current.myRole} className="ml-1 hidden sm:inline-flex" />
        <Icon
          name="chev-down"
          size={16}
          className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          id={menuId}
          className="absolute top-full left-0 z-20 mt-2 flex w-85 max-w-[calc(100vw-2rem)] flex-col rounded-2xl border border-border bg-surface p-2 shadow-e3"
        >
          <div className="px-2.5 py-2 text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
            Switch household
          </div>

          <ul className="flex max-h-90 flex-col gap-0.5 overflow-y-auto">
            {households.map((household) => {
              const isCurrent = household.id === current.id
              return (
                <li key={household.id}>
                  <button
                    type="button"
                    aria-current={isCurrent ? 'true' : undefined}
                    onClick={() => {
                      close()
                      if (!isCurrent) onSelect(household.id)
                    }}
                    className={`flex w-full cursor-pointer items-center gap-2.5 rounded-input px-3 py-2.5 text-left text-ink ${
                      isCurrent ? 'bg-accent-soft' : 'hover:bg-surface-2'
                    }`}
                  >
                    <HouseholdMark household={household} tint={HOUSEHOLD_TINT[household.myRole]} />
                    <span className="flex min-w-0 flex-auto flex-col">
                      <span className="truncate text-small font-[650]">{household.name}</span>
                      <span className="text-caption text-muted">
                        {memberLabel(household.memberCount)}
                      </span>
                    </span>
                    <RoleBadge role={household.myRole} />
                    {isCurrent ? (
                      <Icon name="check" size={16} label="Current" className="text-accent" />
                    ) : (
                      <span className="size-4 flex-none" aria-hidden="true" />
                    )}
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="my-1.5 h-px bg-border" />
          <Link
            to="/households"
            onClick={close}
            className="flex items-center gap-2.5 rounded-input px-3 py-2.5 text-control font-semibold text-accent hover:bg-surface-2"
          >
            <Icon name="plus" size={16} />
            Create household
          </Link>
        </div>
      )}
    </div>
  )
}
