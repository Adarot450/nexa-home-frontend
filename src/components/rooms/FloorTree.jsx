import { useState } from 'react'
import { formatWatts } from '../../lib/dashboard.js'
import { floorFormSchema, roomFormSchema } from '../../schemas/rooms.js'
import Icon from '../ui/Icon.jsx'
import { CARD } from '../ui/styles.js'
import ConfirmBox from './ConfirmBox.jsx'
import NameForm from './NameForm.jsx'

// Rooms & groups › Floors: every floor with its rooms (device count and live watts).
// Picking a room shows its groups. Owners and members can add rooms (per floor) and floors,
// rename a floor, and delete one once it has no rooms (the backend refuses otherwise).
// `adding` is null, { type: 'floor' } or { type: 'room', floorId }.

function Watts({ value }) {
  return <span className="font-num text-small font-semibold tabular-nums">{formatWatts(value)} W</span>
}

function RoomRow({ room, selected, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(room.id)}
      aria-current={selected ? 'true' : undefined}
      className={`ml-5.5 flex min-h-10 cursor-pointer items-center gap-2.5 rounded-input px-2.5 text-left text-sm focus-visible:outline-2 focus-visible:outline-accent ${
        selected ? 'bg-accent-soft font-semibold text-accent' : 'text-ink hover:bg-surface-2'
      }`}
    >
      <Icon name="rooms" size={16} className={selected ? '' : 'text-muted'} />
      <span className="min-w-0 flex-auto truncate">{room.name}</span>
      <span className={`text-small tabular-nums ${selected ? '' : 'text-muted'}`}>
        {room.devices.length} · {formatWatts(room.totalWatts)} W
      </span>
    </button>
  )
}

const ROW_BUTTON =
  'grid size-8 flex-none cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted'

export default function FloorTree({
  floors,
  selectedRoomId,
  canEdit,
  busy,
  adding,
  onSelect,
  onAdd,
  onCancel,
  onCreateRoom,
  onCreateFloor,
  onRenameFloor,
  onDeleteFloor,
}) {
  // The floor whose rename form or delete confirm is open: { id, mode: 'rename' | 'delete' }.
  const [step, setStep] = useState(null)
  const close = () => setStep(null)
  return (
    <section className={`${CARD} self-start`} aria-labelledby="floors-title">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 id="floors-title" className="text-sm font-semibold">
          Floors
        </h2>
        <span className="text-small text-muted">Live W</span>
      </div>
      <div className="flex flex-col gap-0.5 p-2.5">
        {floors.length === 0 && <p className="p-2.5 text-small text-muted">No floors yet.</p>}
        {floors.map((floor, index) => (
          <div key={floor.id} className={`flex flex-col gap-0.5 ${index > 0 ? 'mt-1.5' : ''}`}>
            <div className="flex min-h-10 items-center gap-2.5 px-2.5">
              <Icon name="layers" size={16} className="text-muted" />
              <h3 className="min-w-0 flex-auto truncate text-sm font-semibold">{floor.name}</h3>
              <Watts value={floor.totalWatts} />
              {canEdit && (
                <>
                  <button
                    type="button"
                    onClick={() => onAdd({ type: 'room', floorId: floor.id })}
                    aria-label={`Add a room on ${floor.name}`}
                    className={ROW_BUTTON}
                  >
                    <Icon name="plus" size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep({ id: floor.id, mode: 'rename' })}
                    aria-label={`Rename ${floor.name}`}
                    title={`Rename ${floor.name}`}
                    className={ROW_BUTTON}
                  >
                    <Icon name="edit" size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep({ id: floor.id, mode: 'delete' })}
                    disabled={floor.rooms.length > 0 || busy}
                    aria-label={
                      floor.rooms.length > 0
                        ? `Delete ${floor.name} (delete its ${floor.rooms.length === 1 ? 'room' : 'rooms'} first)`
                        : `Delete ${floor.name}`
                    }
                    title={floor.rooms.length > 0 ? 'Delete its rooms first' : `Delete ${floor.name}`}
                    className={`${ROW_BUTTON} enabled:hover:bg-fault-soft enabled:hover:text-fault`}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </>
              )}
            </div>
            {step?.id === floor.id && step.mode === 'rename' && (
              <div className="mx-2.5 mb-1">
                <NameForm
                  key={floor.id}
                  id="rename-floor-name"
                  label={`Rename ${floor.name}`}
                  submitLabel="Save"
                  savingLabel="Saving…"
                  initialName={floor.name}
                  schema={floorFormSchema}
                  onSubmit={async (name) => {
                    await onRenameFloor(floor, name)
                    close()
                  }}
                  onCancel={close}
                />
              </div>
            )}
            {step?.id === floor.id && step.mode === 'delete' && floor.rooms.length === 0 && (
              <ConfirmBox
                className="mx-2.5 mb-1"
                title={`Delete ${floor.name}?`}
                detail="It has no rooms."
                confirmLabel="Delete floor"
                busy={busy}
                onConfirm={() => onDeleteFloor(floor)}
                onCancel={close}
              />
            )}
            {floor.rooms.map((room) => (
              <RoomRow key={room.id} room={room} selected={room.id === selectedRoomId} onSelect={onSelect} />
            ))}
            {floor.rooms.length === 0 && <p className="ml-5.5 px-2.5 py-2 text-small text-muted">No rooms yet.</p>}
            {adding?.type === 'room' && adding.floorId === floor.id && (
              <div className="mt-2 ml-6.5">
                <NameForm
                  key={floor.id}
                  id="new-room-name"
                  label={`New room on ${floor.name}`}
                  submitLabel="Add room"
                  schema={roomFormSchema}
                  onSubmit={(name) => onCreateRoom(floor.id, name)}
                  onCancel={onCancel}
                />
              </div>
            )}
          </div>
        ))}
        {adding?.type === 'floor' && (
          <div className="mt-2">
            <NameForm
              id="new-floor-name"
              label="New floor"
              submitLabel="Add floor"
              schema={floorFormSchema}
              onSubmit={onCreateFloor}
              onCancel={onCancel}
            />
          </div>
        )}
      </div>
    </section>
  )
}
