import { areaPowerAction } from '../../lib/dashboard.js'
import Icon from '../ui/Icon.jsx'
import { buttonClass } from '../ui/styles.js'

// "Turn off room" while any light or AC in it is on, "Turn on room" when they're all off.
// Disabled when there's nothing to switch (no lights/ACs, or only faulty/offline ones).
export default function AreaPowerButton({ area, kind, devices, variant, onTurnOff, onTurnOn, busy }) {
  const action = areaPowerAction(devices)
  const turnOn = action === 'on'
  return (
    <button
      type="button"
      className={buttonClass({ variant, size: 'sm' })}
      onClick={() => (turnOn ? onTurnOn(area.id) : onTurnOff(area.id))}
      disabled={busy || !action}
      title={action ? undefined : 'No lights or ACs here can be switched'}
    >
      <Icon name="power" size={14} />
      {turnOn ? 'Turn on' : 'Turn off'} {kind}
    </button>
  )
}
