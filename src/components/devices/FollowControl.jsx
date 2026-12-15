import { useCallback, useId, useRef, useState } from 'react'
import { useDismiss } from '../../hooks/useDismiss.js'
import { followState, metricLabel } from '../../lib/subscriptions.js'
import Icon from '../ui/Icon.jsx'
import { PowerSwitch } from './DeviceControls.jsx'

// Device detail's Follow control (design: Device detail › Follow this device): the switch follows
// every reading or unfollows, and the chevron opens a menu to follow only some readings.
// `subscriptions` are the user's own for this device; `onChange(metric, on)` with metric null
// for "Every reading".

const sentence = (text) => text.charAt(0).toUpperCase() + text.slice(1)

function summary(all, followed) {
  if (all) return 'Following every reading'
  if (followed.length === 0) return 'Follow this device'
  if (followed.length === 1) return `Following ${metricLabel(followed[0])}`
  return `Following ${followed.length} readings`
}

function Option({ label, checked, disabled, onChange }) {
  return (
    <label
      className={`flex min-h-10 items-center gap-3 rounded-input px-3 text-control font-medium has-focus-visible:outline-2 has-focus-visible:outline-accent ${
        disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer hover:bg-surface-2'
      }`}
    >
      <input type="checkbox" className="sr-only" checked={checked} disabled={disabled} onChange={onChange} />
      <span
        className={`grid size-4.5 flex-none place-items-center rounded-[5px] border ${
          checked ? 'border-accent bg-accent text-accent-ink' : 'border-border-strong bg-surface'
        }`}
        aria-hidden="true"
      >
        {checked && <Icon name="check" size={12} />}
      </span>
      {label}
    </label>
  )
}

export default function FollowControl({ subscriptions, metrics, busy, onChange }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(rootRef, open, close)

  const { all, metrics: followedSet } = followState(subscriptions)
  const followed = metrics.filter((m) => followedSet.has(m))
  const following = subscriptions.length > 0
  const label = summary(all, followed)

  return (
    <div ref={rootRef} className="relative">
      <div className="flex h-10 items-center gap-2.5 rounded-input border border-border-strong bg-surface pr-1 pl-3.5 text-control font-semibold">
        <Icon name="bell" size={16} />
        <span>{label}</span>
        <PowerSwitch
          on={following}
          label={following ? 'Unfollow this device' : 'Follow every reading of this device'}
          disabled={busy}
          onChange={(on) => onChange(null, on)}
        />
        <button
          type="button"
          className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
          aria-label="Choose which readings to follow"
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((isOpen) => !isOpen)}
        >
          <Icon name="chev-down" size={16} />
        </button>
      </div>
      {open && (
        <fieldset
          id={menuId}
          className="absolute top-full right-0 z-20 mt-2 flex w-72 flex-col rounded-2xl border border-border bg-surface p-1.5 shadow-e3"
          aria-busy={busy}
        >
          <legend className="sr-only">Readings to follow</legend>
          <p className="px-3 pt-2 pb-1.5 text-small text-muted">
            Followed readings show live on My subscriptions.
          </p>
          <Option label="Every reading" checked={Boolean(all)} disabled={busy} onChange={() => onChange(null, !all)} />
          <div className="my-1 h-px bg-border" />
          {metrics.map((metric) => {
            const checked = Boolean(all) || followedSet.has(metric)
            return (
              <Option
                key={metric}
                label={sentence(metricLabel(metric))}
                checked={checked}
                disabled={busy}
                onChange={() => onChange(metric, !checked)}
              />
            )
          })}
        </fieldset>
      )}
    </div>
  )
}
