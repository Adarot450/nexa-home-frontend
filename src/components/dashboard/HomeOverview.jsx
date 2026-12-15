import { Fragment } from 'react'
import { Link } from 'react-router'
import { formatWatts } from '../../lib/dashboard.js'
import Icon from '../ui/Icon.jsx'
import { CARD } from '../ui/styles.js'
import AreaPowerButton from './AreaPowerButton.jsx'
import RoomCard, { ROOM_TILE } from './RoomCard.jsx'

// House → floors → rooms, with live watts at every level (design: Dashboard › home card).

function Watts({ value, className }) {
  return (
    <span className={`font-num font-semibold tracking-[-0.01em] tabular-nums ${className}`}>
      {formatWatts(value)}
      <small className="ml-0.5 text-[0.6em] font-medium text-muted">W</small>
    </span>
  )
}

function FloorSection({ floor, houseWatts, onTurnOff, onTurnOn, busy }) {
  const devices = floor.rooms.flatMap((room) => room.devices)
  const roomNames = floor.rooms.map((room) => room.name).join(', ')

  return (
    <section className="flex flex-col gap-3" aria-label={floor.name}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Icon name="layers" className="text-muted" />
          <h3 className="text-sm font-semibold">{floor.name}</h3>
          <span className="text-small text-muted">
            {roomNames ? `${roomNames} · ` : ''}
            {devices.length} {devices.length === 1 ? 'device' : 'devices'}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Watts value={floor.totalWatts} className="text-[17px]" />
          {onTurnOff && (
            <AreaPowerButton
              area={floor}
              kind="floor"
              devices={devices}
              onTurnOff={onTurnOff}
              onTurnOn={onTurnOn}
              busy={busy}
            />
          )}
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {floor.rooms.map((room) => (
          <RoomCard
            key={room.id}
            room={room}
            houseWatts={houseWatts}
            onTurnOff={onTurnOff}
            onTurnOn={onTurnOn}
            busy={busy}
          />
        ))}
        {floor.rooms.length % 2 === 1 && (
          <Link
            to="/rooms"
            className={`${ROOM_TILE} min-h-37.5 items-center justify-center border-dashed border-border text-muted hover:text-ink`}
          >
            <Icon name="plus" size={20} />
            <span className="text-small font-semibold">Add a room to {floor.name}</span>
          </Link>
        )}
      </div>
    </section>
  )
}

export default function HomeOverview({ name, floors, houseWatts, onTurnOff, onTurnOn, busy }) {
  return (
    <section className={CARD} aria-labelledby="home-overview-title">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 id="home-overview-title" className="text-base font-semibold tracking-[-0.015em]">
            {name}
          </h2>
          <p className="text-small text-muted">House → floors → rooms, live watts at every level</p>
        </div>
        <Watts value={houseWatts} className="text-2xl" />
      </div>
      <div className="flex flex-col gap-5.5 p-5">
        {floors.length === 0 && (
          <p className="text-muted">
            No floors or rooms yet. <Link to="/rooms" className="font-semibold text-accent">Set up rooms</Link>
          </p>
        )}
        {floors.map((floor, index) => (
          <Fragment key={floor.id}>
            {index > 0 && <div className="h-px bg-border" />}
            <FloorSection
              floor={floor}
              houseWatts={houseWatts}
              onTurnOff={onTurnOff}
              onTurnOn={onTurnOn}
              busy={busy}
            />
          </Fragment>
        ))}
      </div>
    </section>
  )
}
