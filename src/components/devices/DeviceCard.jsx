import { Link } from 'react-router'
import { deviceIcon, formatWatts } from '../../lib/dashboard.js'
import { KIND_LABEL, SETPOINT } from '../../lib/devices.js'
import Icon from '../ui/Icon.jsx'
import { BrightnessSlider, PowerSwitch, SetpointStepper, StatusBadge } from './DeviceControls.jsx'

// One device (design: Core components › Device card; Devices screen). Lights get a
// brightness slider, ACs a setpoint stepper, plugs their live watts, sensors their readings.
// FAULT gets a red border and the reason; OFFLINE is greyed out and dashed.
// `canControl` false (a guest outside their access) shows it read-only with a lock line.

const ON_ICON = {
  LIGHT: 'bg-light-on-soft text-light-on',
  POWER: 'bg-energy-soft text-energy',
  CLIMATE: 'bg-accent-soft text-accent',
}

const CARD_STATE = {
  FAULT: 'border-2 border-fault p-[15px] shadow-[0_0_0_4px_var(--fault-soft)]',
  OFFLINE: 'border border-dashed border-border-strong bg-surface-2 p-4',
}

function Reading({ value, label }) {
  return (
    <div className="flex flex-col gap-0.5">
      <b className="font-num text-xl font-semibold tracking-[-0.01em] tabular-nums">{value}</b>
      <span className="text-caption text-muted">{label}</span>
    </div>
  )
}

export function Readings({ device }) {
  const { readings } = device
  const items = []
  if (typeof readings.temperature === 'number') items.push([`${readings.temperature.toFixed(1)} °C`, 'Temperature'])
  if (typeof readings.setpoint === 'number') items.push([`${readings.setpoint.toFixed(1)}°`, 'Setpoint'])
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

function Watts({ watts }) {
  return (
    <div className="font-num text-[26px] font-semibold tabular-nums">
      {formatWatts(watts)}
      <small className="ml-0.5 text-[13px] font-medium text-muted">W</small>
    </div>
  )
}

function StatusRow({ status, note }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <StatusBadge status={status} />
      {note && <span className="text-caption text-muted">{note}</span>}
    </div>
  )
}

// The card body for a device the user can control, by kind.
function Controls({ device, on, busy, onBrightness, onSetpoint }) {
  if (device.kind === 'LIGHT') {
    return (
      <>
        <StatusRow status={device.status} note={`${formatWatts(device.powerWatts)} W`} />
        <BrightnessSlider device={device} on={on} disabled={!on || busy} onCommit={onBrightness} />
      </>
    )
  }
  if (device.kind === 'POWER') {
    return (
      <>
        <Watts watts={device.powerWatts} />
        <StatusRow status={device.status} />
      </>
    )
  }
  if (device.kind === 'CLIMATE') {
    const { temperature } = device.readings
    return (
      <>
        <div className="flex items-center justify-between gap-3">
          {typeof temperature === 'number' ? <Reading value={`${temperature.toFixed(1)}°`} label="Now" /> : <span />}
          <SetpointStepper device={device} disabled={!on || busy} onChange={onSetpoint} />
        </div>
        <StatusRow status={device.status} note={`${SETPOINT.min}–${SETPOINT.max} °C`} />
      </>
    )
  }
  return (
    <>
      <Readings device={device} />
      <StatusRow status={device.status} />
    </>
  )
}

function Body({ device, on, canControl, busy, onBrightness, onSetpoint }) {
  if (device.status === 'OFFLINE') {
    return (
      <>
        <div className="flex items-center gap-2 text-small text-muted">
          <Icon name="wifi-off" size={16} />
          Not reachable. Readings resume when it reconnects.
        </div>
        <StatusRow status="OFFLINE" />
      </>
    )
  }
  if (device.status === 'FAULT') {
    return (
      <>
        <div className="flex items-start gap-2 rounded-input bg-fault-soft px-2.75 py-2.25 text-small leading-snug font-medium text-fault">
          <Icon name="alert" size={16} />
          <span>Needs attention{device.statusMessage ? `: ${device.statusMessage.replace(/^needs attention:\s*/i, '')}` : ''}</span>
        </div>
        <StatusRow status="FAULT" note="can’t turn on" />
      </>
    )
  }
  if (!canControl) {
    return (
      <>
        {device.kind === 'POWER' ? <Watts watts={device.powerWatts} /> : <Readings device={device} />}
        {device.kind !== 'SENSOR' && (
          <div className="flex items-center gap-2 rounded-lg bg-surface-2 px-2.5 py-1.75 text-xs text-muted">
            <Icon name="lock" size={14} />
            Not shared with guests
          </div>
        )}
      </>
    )
  }
  return <Controls device={device} on={on} busy={busy} onBrightness={onBrightness} onSetpoint={onSetpoint} />
}

export default function DeviceCard({ device, canControl = true, onToggle, onBrightness, onSetpoint, busy }) {
  const on = device.readings.on === true && device.status === 'ONLINE'
  const hasSwitch = device.kind !== 'SENSOR'
  const offline = device.status === 'OFFLINE'
  const iconTint = offline
    ? 'bg-surface-3 text-faint'
    : device.status === 'FAULT'
      ? 'bg-fault-soft text-fault'
      : on && hasSwitch
        ? ON_ICON[device.kind]
        : 'bg-surface-2 text-ink-2'
  const meta = [device.vendorName, KIND_LABEL[device.kind]]
  if (device.kind === 'CLIMATE' && on) meta.push(`${formatWatts(device.powerWatts)} W`)
  if (!hasSwitch) meta.push('read-only')
  const unavailable = device.status === 'FAULT' || offline
  const reason = unavailable ? `, unavailable while ${device.status.toLowerCase()}` : canControl ? '' : ', locked'

  return (
    <div
      className={`flex min-h-42 flex-col gap-3.5 rounded-card ${CARD_STATE[device.status] ?? 'border border-border bg-surface p-4 shadow-e1'} ${canControl || unavailable ? '' : 'opacity-80'}`}
    >
      <div className="flex items-start gap-3">
        <div className={`grid size-10 flex-none place-items-center rounded-[11px] ${iconTint}`}>
          <Icon name={deviceIcon(device)} />
        </div>
        <div className="min-w-0 flex-auto">
          <Link
            to={`/devices/${encodeURIComponent(device.id)}`}
            className={`text-[14.5px] leading-tight font-semibold hover:underline ${offline ? 'text-faint' : 'text-ink hover:text-ink'}`}
          >
            {device.name}
          </Link>
          <div className="mt-0.5 text-xs text-muted">{meta.join(' · ')}</div>
        </div>
        {hasSwitch && (
          <PowerSwitch
            on={on}
            label={`${device.name} power${reason}`}
            disabled={!canControl || busy || unavailable}
            onChange={(next) => onToggle(device, next)}
          />
        )}
      </div>

      <div className="mt-auto flex flex-col gap-3">
        <Body
          device={device}
          on={on}
          canControl={canControl}
          busy={busy}
          onBrightness={onBrightness}
          onSetpoint={onSetpoint}
        />
      </div>
    </div>
  )
}
