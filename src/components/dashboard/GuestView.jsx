import { guestCanControl, guestSchedule } from '../../lib/dashboard.js'
import DeviceCard from '../devices/DeviceCard.jsx'
import Icon from '../ui/Icon.jsx'
import RoleBadge from '../ui/RoleBadge.jsx'
import AlertsCard from './AlertsCard.jsx'

// Guest dashboard body (design: Dashboard — Guest): what the guest's access covers,
// the rooms they can use as device cards, rooms outside their access as locked tiles,
// and alerts read-only.

const GRID = 'grid grid-cols-1 gap-4 sm:grid-cols-2 wide:grid-cols-4'

export function GuestAccessBanner({ householdName, permissions }) {
  return (
    <div className="flex flex-wrap items-center gap-3.5 rounded-[14px] bg-guest-soft px-4.5 py-3.5 text-guest">
      <Icon name="shield" size={20} />
      <div className="min-w-0 flex-auto text-ink">
        <div className="font-[650]">You have guest access to {householdName}</div>
        <div className="text-small text-muted">
          {permissions
            ? `${permissions.roomIds.length} ${permissions.roomIds.length === 1 ? 'room' : 'rooms'} · ${guestSchedule(permissions)}`
            : 'No rooms shared with you yet. Ask an owner to add some.'}
        </div>
      </div>
      <RoleBadge role="GUEST" />
    </div>
  )
}

function RoomSection({ room, floorName, permissions, onToggle, onBrightness, onSetpoint, busy }) {
  const titleId = `guest-room-${room.id}`
  const controllable = room.devices.filter((d) => guestCanControl(permissions, d)).length
  return (
    <section className="flex flex-col gap-3" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <h2 id={titleId} className="text-base font-semibold">
            {room.name}
          </h2>
          <span className="text-small text-muted">{floorName}</span>
        </div>
        <span className="text-small text-muted">
          {controllable} of {room.devices.length} devices are yours to control
        </span>
      </div>
      <div className={GRID}>
        {room.devices.map((device) => (
          <DeviceCard
            key={device.id}
            device={device}
            canControl={guestCanControl(permissions, device)}
            onToggle={onToggle}
            onBrightness={onBrightness}
            onSetpoint={onSetpoint}
            busy={busy}
          />
        ))}
      </div>
    </section>
  )
}

function LockedRooms({ rooms }) {
  if (rooms.length === 0) return null
  return (
    <section className="flex flex-col gap-3" aria-labelledby="guest-locked-title">
      <h2 id="guest-locked-title" className="text-base font-semibold">
        Other rooms
      </h2>
      <div className={GRID}>
        {rooms.map(({ room, floorName }) => (
          <div
            key={room.id}
            className="flex flex-col justify-center gap-2 rounded-card border border-dashed border-border bg-surface-2 p-4.5"
          >
            <div className="flex items-center gap-2">
              <Icon name="lock" size={16} className="text-muted" />
              <span className="text-sm font-semibold">
                {room.name} · {floorName}
              </span>
            </div>
            <p className="text-small text-muted">This room isn’t part of your access. Ask an owner to add it.</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function GuestView({ floors, permissions, openAlerts, onToggle, onBrightness, onSetpoint, busy }) {
  const rooms = floors.flatMap((floor) => floor.rooms.map((room) => ({ room, floorName: floor.name })))
  const allowed = new Set(permissions?.roomIds ?? [])
  const mine = rooms.filter(({ room }) => allowed.has(room.id))
  const locked = rooms.filter(({ room }) => !allowed.has(room.id))

  return (
    <>
      {mine.map(({ room, floorName }) => (
        <RoomSection
          key={room.id}
          room={room}
          floorName={floorName}
          permissions={permissions}
          onToggle={onToggle}
          onBrightness={onBrightness}
          onSetpoint={onSetpoint}
          busy={busy}
        />
      ))}
      <LockedRooms rooms={locked} />
      <AlertsCard alerts={openAlerts} viewOnly />
    </>
  )
}
