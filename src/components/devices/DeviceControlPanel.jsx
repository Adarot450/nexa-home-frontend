import { SETPOINT } from '../../lib/devices.js'
import { CARD } from '../ui/styles.js'
import { BrightnessSlider, PowerSwitch, SetpointStepper } from './DeviceControls.jsx'

// Device detail › Controls: power, plus brightness (lights) or setpoint (ACs). Sensors have
// none, so the page doesn't render this for them. While the device is FAULT or OFFLINE, or a
// guest has no access to it, the controls are disabled and the header says why.

function blockedReason(device, canControl) {
  if (device.status === 'FAULT') {
    const reason = device.statusMessage?.replace(/^needs attention:\s*/i, '')
    return `Needs attention${reason ? `: ${reason}` : ''}. Can’t turn on until it’s fixed.`
  }
  if (device.status === 'OFFLINE') return 'Not reachable. Controls come back when it reconnects.'
  if (!canControl) return 'Not shared with guests.'
  return null
}

function Field({ label, hint, children }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-small font-semibold text-ink-2">{label}</span>
      {children}
      {hint && <span className="text-caption text-muted">{hint}</span>}
    </div>
  )
}

export default function DeviceControlPanel({ device, canControl, busy, actions }) {
  const on = device.readings.on === true && device.status === 'ONLINE'
  const blocked = blockedReason(device, canControl)
  const disabled = Boolean(blocked) || busy
  // A FAULT device can still be switched off (the backend only refuses turning it on).
  const powerDisabled = busy || !canControl || device.status === 'OFFLINE' || (device.status === 'FAULT' && !on)

  return (
    <section className={CARD} aria-labelledby="controls-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 id="controls-title" className="text-sm font-semibold">
          Controls
        </h2>
        {blocked && <span className="text-small text-muted">{blocked}</span>}
      </div>
      <div className="flex flex-wrap items-start gap-8 p-5">
        <Field label="Power">
          <div className="flex items-center gap-2.5">
            <PowerSwitch
              on={on}
              label={`${device.name} power`}
              disabled={powerDisabled}
              onChange={(next) => actions.toggle(device, next)}
            />
            <span className="font-semibold">{on ? 'On' : 'Off'}</span>
          </div>
        </Field>
        {device.kind === 'CLIMATE' && (
          <Field label="Setpoint" hint={`${SETPOINT.min}–${SETPOINT.max} °C in ${SETPOINT.step}° steps`}>
            <SetpointStepper device={device} disabled={disabled || !on} onChange={actions.setSetpoint} />
          </Field>
        )}
        {device.kind === 'LIGHT' && (
          <div className="min-w-60 flex-1">
            <Field label="Brightness" hint={on ? 'Sent when you let go' : 'Turn the light on to dim it'}>
              <BrightnessSlider device={device} on={on} disabled={disabled || !on} onCommit={actions.setBrightness} />
            </Field>
          </div>
        )}
      </div>
    </section>
  )
}
