import { Link } from 'react-router'
import { deviceChip, formatWatts, loadShare, roomSummary } from '../../lib/dashboard.js'
import Icon from '../ui/Icon.jsx'
import AreaPowerButton from './AreaPowerButton.jsx'

// One room in the house overview: live watts, share of the house load, a chip per device
// and Turn off / Turn on room (lights and ACs). A room with a faulty device gets a red-tinted border.

const CHIP_TONE = {
  on: 'bg-accent-soft text-accent',
  off: 'bg-surface-2 text-ink-2',
  fault: 'bg-fault-soft text-fault shadow-[inset_0_0_0_1px_var(--fault)]',
  offline: 'bg-transparent text-faint shadow-[inset_0_0_0_1px_var(--border-strong)]',
}

export const ROOM_TILE = 'flex flex-col gap-3 rounded-[14px] border bg-surface px-4 py-3.5'

export default function RoomCard({ room, houseWatts, onTurnOff, onTurnOn, busy }) {
  const hasFault = room.devices.some((d) => d.status === 'FAULT')
  const share = loadShare(room.totalWatts, houseWatts)

  return (
    <div className={`${ROOM_TILE} ${hasFault ? 'border-fault/45' : 'border-border'}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h4 className="text-sm font-semibold">{room.name}</h4>
          <div className="text-caption text-muted">{roomSummary(room)}</div>
        </div>
        <div className="font-num text-xl font-semibold tracking-[-0.01em] tabular-nums">
          {formatWatts(room.totalWatts)}
          <small className="ml-0.5 text-[0.6em] font-medium text-muted">W</small>
        </div>
      </div>

      <div
        className="h-2 overflow-hidden rounded bg-surface-3"
        role="img"
        aria-label={`${share}% of house load`}
      >
        <i className="block h-full rounded bg-accent" style={{ width: `${share}%` }} />
      </div>

      {room.devices.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {room.devices.map((device) => {
            const chip = deviceChip(device, room.name)
            return (
              <li
                key={device.id}
                title={device.status === 'FAULT' ? (device.statusMessage ?? undefined) : device.name}
                className={`inline-flex h-7 items-center gap-1.5 rounded-lg pr-2.5 pl-2 text-xs font-medium whitespace-nowrap ${CHIP_TONE[chip.tone]}`}
              >
                <Icon name={chip.icon} size={14} />
                {chip.text}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="text-small text-muted">No devices in this room yet.</p>
      )}

      <div className="flex items-center justify-between gap-3">
        <Link to="/devices" className="text-small font-semibold text-accent hover:text-accent-hover">
          Open room
        </Link>
        {onTurnOff && (
          <AreaPowerButton
            area={room}
            kind="room"
            devices={room.devices}
            variant="ghost"
            onTurnOff={onTurnOff}
            onTurnOn={onTurnOn}
            busy={busy}
          />
        )}
      </div>
    </div>
  )
}
