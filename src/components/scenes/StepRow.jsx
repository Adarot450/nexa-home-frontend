import { SETPOINT, clampSetpoint } from '../../lib/devices.js'
import {
  KIND_ICON,
  OP_LABEL,
  clampBrightness,
  formatValue,
  opsFor,
  stepWarning,
  withDevice,
  withOp,
} from '../../lib/scenes.js'
import Icon from '../ui/Icon.jsx'

// One step in the scene editor: device, action and (for Set…) its value, with move up/down
// and remove. A warning says when the backend would skip it right now (FAULT, OFFLINE, removed).
// The rule editor reuses it for its actions: `noun` names the row in labels ("Action 2 device")
// and `warningFor(device, op)` gives its own wording.

const SELECT =
  'h-9 min-w-0 cursor-pointer rounded-input border bg-surface px-2.5 text-control text-ink focus:border-accent focus:ring-3 focus:ring-accent-soft focus:outline-none'
const ICON_BUTTON =
  'grid size-8 flex-none cursor-pointer place-items-center rounded-lg text-ink-2 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35'
const STEP_BUTTON =
  'grid size-9 cursor-pointer place-items-center text-ink-2 hover:bg-surface-2 disabled:cursor-not-allowed disabled:opacity-35'

function SetpointValue({ value, label, onChange }) {
  return (
    <div
      className="inline-flex h-9 flex-none items-center overflow-hidden rounded-input border border-border-strong bg-surface"
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className={STEP_BUTTON}
        aria-label="Lower setpoint"
        disabled={value <= SETPOINT.min}
        onClick={() => onChange(clampSetpoint(value - SETPOINT.step))}
      >
        <Icon name="minus" size={14} />
      </button>
      <output className="grid h-full min-w-16 place-items-center border-x border-border font-num text-[15px] font-semibold tabular-nums">
        {formatValue('SET_SETPOINT', value)}
      </output>
      <button
        type="button"
        className={STEP_BUTTON}
        aria-label="Raise setpoint"
        disabled={value >= SETPOINT.max}
        onClick={() => onChange(clampSetpoint(value + SETPOINT.step))}
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  )
}

function BrightnessValue({ value, label, onChange }) {
  return (
    <div className="flex w-44 flex-none items-center gap-2.5">
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(event) => onChange(clampBrightness(Number(event.target.value)))}
        aria-label={label}
        className="h-5 min-w-0 flex-1 cursor-pointer accent-accent"
      />
      <span className="min-w-10 text-right text-[13px] font-semibold tabular-nums">{formatValue('SET_BRIGHTNESS', value)}</span>
    </div>
  )
}

export default function StepRow({
  step,
  index,
  count,
  device,
  groups,
  error,
  noun = 'Step',
  warningFor = stepWarning,
  onChange,
  onRemove,
  onMove,
}) {
  const n = index + 1
  const label = `${noun} ${n}`
  const lower = label.toLowerCase()
  const warning = step.deviceId ? warningFor(device, step.op) : null
  const pickDevice = (id) => onChange(withDevice(step, groups.flatMap((g) => g.devices).find((d) => d.id === id)))
  const setValue = (value) => onChange({ ...step, value })

  return (
    <li className={`flex flex-col gap-2 rounded-xl border bg-surface p-2.5 ${warning ? 'border-warning' : 'border-border'}`}>
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="w-5 text-center font-num text-sm font-semibold text-muted">{n}</span>
        <span className="flex min-w-0 items-center gap-2">
          <Icon name={KIND_ICON[device?.kind] ?? 'devices'} size={16} className="text-muted" />
          <select
            value={step.deviceId}
            onChange={(event) => pickDevice(event.target.value)}
            aria-label={`${label} device`}
            aria-invalid={Boolean(error)}
            className={`${SELECT} w-56 ${error ? 'border-fault' : 'border-border-strong'}`}
          >
            <option value="" disabled>
              Pick a device
            </option>
            {step.deviceId && !device && <option value={step.deviceId}>Removed device</option>}
            {groups.map((group) => (
              <optgroup key={group.label} label={group.label}>
                {group.devices.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </span>
        {device && (
          <select
            value={step.op}
            onChange={(event) => onChange(withOp(step, event.target.value))}
            aria-label={`${label} action`}
            className={`${SELECT} w-40 border-border-strong`}
          >
            {opsFor(device.kind).map((op) => (
              <option key={op} value={op}>
                {OP_LABEL[op]}
              </option>
            ))}
          </select>
        )}
        {device && step.op === 'SET_BRIGHTNESS' && (
          <BrightnessValue value={step.value} label={`${label} brightness`} onChange={setValue} />
        )}
        {device && step.op === 'SET_SETPOINT' && (
          <SetpointValue value={step.value} label={`${label} setpoint`} onChange={setValue} />
        )}
        <div className="ml-auto flex items-center gap-0.5">
          <button type="button" className={ICON_BUTTON} aria-label={`Move ${lower} up`} disabled={index === 0} onClick={() => onMove(-1)}>
            <Icon name="chev-up" size={16} />
          </button>
          <button
            type="button"
            className={ICON_BUTTON}
            aria-label={`Move ${lower} down`}
            disabled={index === count - 1}
            onClick={() => onMove(1)}
          >
            <Icon name="chev-down" size={16} />
          </button>
          <button type="button" className={ICON_BUTTON} aria-label={`Remove ${lower}`} onClick={onRemove}>
            <Icon name="x" size={16} />
          </button>
        </div>
      </div>
      {error && <p className="pl-7.5 text-xs font-medium text-fault">{error}</p>}
      {!error && warning && (
        <p className="flex items-center gap-1.5 pl-7.5 text-caption font-semibold text-warning">
          <Icon name="alert" size={14} />
          {warning}
        </p>
      )}
    </li>
  )
}
