import { useState } from 'react'
import { deviceIcon, formatWatts } from '../../lib/dashboard.js'
import Icon from '../ui/Icon.jsx'
import { CARD } from '../ui/styles.js'

// Device card on the guest dashboard (design: Core components › Device card).
// Devices the guest may control get a power switch (and brightness for lights);
// the rest are shown read-only with a lock line.

const STATUS_BADGE = {
  ONLINE: 'bg-online-soft text-online',
  OFF: 'bg-off-soft text-off',
  FAULT: 'bg-fault-soft text-fault',
  OFFLINE: 'border border-dashed border-offline text-offline',
}

const ON_ICON = {
  LIGHT: 'bg-light-on-soft text-light-on',
  POWER: 'bg-energy-soft text-energy',
}

function Reading({ value, label }) {
  return (
    <div className="flex flex-col gap-0.5">
      <b className="font-num text-xl font-semibold tabular-nums">{value}</b>
      <span className="text-caption text-muted">{label}</span>
    </div>
  )
}

function Readings({ device }) {
  const { readings } = device
  const items = []
  if (typeof readings.temperature === 'number') items.push([`${readings.temperature.toFixed(1)}°`, 'Now'])
  if (typeof readings.setpoint === 'number') items.push([`${readings.setpoint}°`, 'Setpoint'])
  if (typeof readings.humidity === 'number') items.push([`${Math.round(readings.humidity)}%`, 'Humidity'])
  if ('motion' in readings) items.push([readings.motion ? 'Motion' : 'Clear', 'Motion'])
  if (typeof readings.battery === 'number') items.push([`${Math.round(readings.battery)}%`, 'Battery'])
  if (items.length === 0) return null
  return (
    <div className="flex flex-wrap gap-4.5">
      {items.map(([value, label]) => (
        <Reading key={label} value={value} label={label} />
      ))}
    </div>
  )
}

// An off light shows 0%, as in the design; dragging it while off is disabled.
function BrightnessSlider({ device, on, disabled, onCommit }) {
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
        className="h-5 flex-1 cursor-pointer accent-accent disabled:cursor-not-allowed"
      />
      <span className="min-w-10.5 text-right text-[13px] font-semibold tabular-nums">{value}%</span>
    </div>
  )
}

export default function GuestDeviceCard({ device, canControl, onToggle, onBrightness, busy }) {
  const on = device.readings.on === true && device.status === 'ONLINE'
  const hasSwitch = device.kind !== 'SENSOR'
  const iconTint =
    on && hasSwitch ? (ON_ICON[device.kind] ?? 'bg-accent-soft text-accent') : 'bg-surface-2 text-ink-2'
  const switchDisabled = !canControl || busy || device.status === 'FAULT' || device.status === 'OFFLINE'

  return (
    <div className={`${CARD} flex min-h-42 flex-col gap-3.5 p-4 ${canControl ? '' : 'opacity-80'}`}>
      <div className="flex items-start gap-3">
        <div className={`grid size-10 flex-none place-items-center rounded-[11px] ${iconTint}`}>
          <Icon name={deviceIcon(device)} />
        </div>
        <div className="min-w-0 flex-auto">
          <div className="text-[14.5px] leading-tight font-semibold">{device.name}</div>
          <div className="mt-0.5 text-xs text-muted">
            {device.vendorName} · {device.kind.toLowerCase()}
            {hasSwitch ? '' : ' · read-only'}
          </div>
        </div>
        {hasSwitch && (
          <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label={`${device.name} power${canControl ? '' : ', locked'}`}
            disabled={switchDisabled}
            onClick={() => onToggle(device, !on)}
            className={`relative h-6.5 w-11 flex-none cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${on ? 'bg-accent' : 'bg-surface-3'}`}
          >
            <span
              className={`absolute top-[3px] size-5 rounded-full bg-surface shadow-e1 transition-[left] ${on ? 'left-[21px]' : 'left-[3px]'}`}
            />
          </button>
        )}
      </div>

      <div className="mt-auto flex flex-col gap-3">
        {canControl ? (
          <>
            <span
              className={`inline-flex h-6 items-center gap-1.5 self-start rounded-full px-2.5 text-caption font-[650] tracking-[0.02em] ${STATUS_BADGE[device.status]}`}
            >
              <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
              {device.status}
            </span>
            {device.kind === 'LIGHT' && (
              <BrightnessSlider device={device} on={on} disabled={!on || busy} onCommit={onBrightness} />
            )}
          </>
        ) : (
          <>
            {device.kind === 'POWER' ? (
              <div className="font-num text-[26px] font-semibold tabular-nums">
                {formatWatts(device.powerWatts)}
                <small className="ml-0.5 text-[13px] font-medium text-muted">W</small>
              </div>
            ) : (
              <Readings device={device} />
            )}
            {hasSwitch && (
              <div className="flex items-center gap-2 rounded-lg bg-surface-2 px-2.5 py-1.5 text-xs text-muted">
                <Icon name="lock" size={14} />
                Not shared with guests
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
