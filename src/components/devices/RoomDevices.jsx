import { formatWatts } from '../../lib/dashboard.js'
import { plural } from '../../lib/devices.js'
import DeviceCard from './DeviceCard.jsx'

// One room on the devices page: name, floor, device count and live watts, then a card per
// device. `devices` is the room's devices that pass the filters; `canControl(device)` says
// whether the user may switch it (always true for owners and members).

export default function RoomDevices({ room, floorName, devices, canControl, actions, busy }) {
  const titleId = `devices-room-${room.id}`
  const count =
    devices.length === room.devices.length
      ? plural(room.devices.length, 'device')
      : `${devices.length} of ${plural(room.devices.length, 'device')}`

  return (
    <section className="flex flex-col gap-3" aria-labelledby={titleId}>
      <div className="flex items-center gap-2.5">
        <h2 id={titleId} className="text-base font-semibold">
          {room.name}
        </h2>
        <span className="text-small text-muted">
          {floorName} · {count}
        </span>
        <span className="ml-auto font-num font-semibold tracking-[-0.01em] tabular-nums">
          {formatWatts(room.totalWatts)}
          <small className="ml-0.5 text-[0.6em] font-medium text-muted">W</small>
        </span>
      </div>
      {devices.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 wide:grid-cols-4">
          {devices.map((device) => (
            <DeviceCard
              key={device.id}
              device={device}
              canControl={canControl(device)}
              onToggle={actions.toggle}
              onBrightness={actions.setBrightness}
              onSetpoint={actions.setSetpoint}
              busy={busy}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-card border border-dashed border-border px-4 py-5 text-small text-muted">
          No devices in this room yet.
        </p>
      )}
    </section>
  )
}
