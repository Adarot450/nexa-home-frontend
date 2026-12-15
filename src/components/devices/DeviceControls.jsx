import { useState } from 'react'
import { SETPOINT, clampSetpoint } from '../../lib/devices.js'
import Icon from '../ui/Icon.jsx'

// Controls inside a device card (design: Core components › Device card, Toggle, Slider,
// Setpoint stepper) and its status badge.

const STATUS_BADGE = {
  ONLINE: 'bg-online-soft text-online',
  OFF: 'bg-off-soft text-off',
  FAULT: 'bg-fault-soft text-fault',
  OFFLINE: 'border border-dashed border-offline text-offline',
}

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex h-6 flex-none items-center gap-1.5 self-start rounded-full px-2.5 text-caption font-[650] tracking-[0.02em] whitespace-nowrap ${STATUS_BADGE[status]}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {status}
    </span>
  )
}

export function PowerSwitch({ on, label, disabled, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!on)}
      className={`relative h-6.5 w-11 flex-none cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${on ? 'bg-accent' : 'bg-surface-3'}`}
    >
      <span
        className={`absolute top-[3px] size-5 rounded-full bg-surface shadow-e1 transition-[left] ${on ? 'left-[21px]' : 'left-[3px]'}`}
      />
    </button>
  )
}

// An off light shows 0%, as in the design; dragging it while off is disabled.
// The new value is sent once, when the user lets go.
export function BrightnessSlider({ device, on, disabled, onCommit }) {
  const [draft, setDraft] = useState(null)
  const value = draft ?? (on ? (device.readings.brightness ?? 0) : 0)
  function commit() {
    if (draft !== null && draft !== device.readings.brightness) onCommit(device, draft)
    setDraft(null)
  }
  return (
    <div className={`flex items-center gap-3 ${disabled ? 'opacity-55' : ''}`}>
      <Icon name="sun" size={16} className="text-muted" />
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        disabled={disabled}
        onChange={(event) => setDraft(Number(event.target.value))}
        onPointerUp={commit}
        onKeyUp={commit}
        onBlur={commit}
        aria-label={`${device.name} brightness`}
        className="h-5 min-w-0 flex-1 cursor-pointer accent-accent disabled:cursor-not-allowed"
      />
      <span className="min-w-10.5 text-right text-[13px] font-semibold tabular-nums">
        {on ? `${value}%` : '—'}
      </span>
    </div>
  )
}

const STEP_BUTTON =
  'grid size-9.5 cursor-pointer place-items-center text-ink-2 hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-35'

// − 24.0° + : each press sends the new setpoint (16–30 °C, half-degree steps).
export function SetpointStepper({ device, disabled, onChange }) {
  const setpoint = device.readings.setpoint
  if (typeof setpoint !== 'number') return null
  const change = (delta) => onChange(device, clampSetpoint(setpoint + delta))
  return (
    <div
      className={`inline-flex h-9.5 flex-none items-center overflow-hidden rounded-xl border border-border-strong bg-surface ${disabled ? 'opacity-50' : ''}`}
      role="group"
      aria-label={`${device.name} setpoint`}
    >
      <button
        type="button"
        className={STEP_BUTTON}
        aria-label="Lower setpoint"
        disabled={disabled || setpoint <= SETPOINT.min}
        onClick={() => change(-SETPOINT.step)}
      >
        <Icon name="minus" size={16} />
      </button>
      <output
        className="grid h-full min-w-16 place-items-center border-x border-border font-num text-base font-semibold tabular-nums"
        aria-live="polite"
      >
        {setpoint.toFixed(1)}°
      </output>
      <button
        type="button"
        className={STEP_BUTTON}
        aria-label="Raise setpoint"
        disabled={disabled || setpoint >= SETPOINT.max}
        onClick={() => change(SETPOINT.step)}
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  )
}
