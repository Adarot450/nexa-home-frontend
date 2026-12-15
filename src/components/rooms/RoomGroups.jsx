import { useState } from 'react'
import { plural } from '../../lib/devices.js'
import { roomGroups, ungroupedDevices } from '../../lib/rooms.js'
import { roomFormSchema } from '../../schemas/rooms.js'
import Icon from '../ui/Icon.jsx'
import { CARD, buttonClass } from '../ui/styles.js'
import ConfirmBox from './ConfirmBox.jsx'
import GroupNode from './GroupNode.jsx'
import NameForm from './NameForm.jsx'
import NewGroupForm from './NewGroupForm.jsx'

// Rooms & groups › the picked room: its device groups with their subgroups, the New group form, the devices that
// are in no group and, for owners and members, Rename and Delete room (delete only once it has
// no devices, as the backend requires; its groups go with it).
// The page keys it by room, so open forms close when another room is picked.

function DeleteRoom({ room, busy, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  const blocked = room.devices.length > 0
  if (confirming && !blocked) {
    return (
      <ConfirmBox
        title={`Delete ${room.name}?`}
        detail={room.groups.length > 0 ? `Its ${plural(room.groups.length, 'group')} will be deleted too.` : 'It has no devices or groups.'}
        confirmLabel="Delete room"
        busy={busy}
        onConfirm={() => onDelete(room)}
        onCancel={() => setConfirming(false)}
      />
    )
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p id="delete-room-hint" className="text-small text-muted">
        {blocked
          ? `To delete this room, move or delete its ${plural(room.devices.length, 'device')} first.`
          : 'This room has no devices, so it can be deleted.'}
      </p>
      <button
        type="button"
        className={buttonClass({ variant: 'danger', size: 'sm' })}
        disabled={blocked || busy}
        aria-describedby="delete-room-hint"
        onClick={() => setConfirming(true)}
      >
        <Icon name="trash" size={14} />
        Delete room
      </button>
    </div>
  )
}

export default function RoomGroups({
  room,
  floor,
  canEdit,
  busy,
  creating,
  onNewGroup,
  onCancel,
  onCreateGroup,
  onRemove,
  onRenameRoom,
  onRenameGroup,
  onMoveGroup,
  onAddDevices,
  onDeleteGroup,
  onDeleteRoom,
}) {
  const [renaming, setRenaming] = useState(false)
  const groups = roomGroups(room)
  const ungrouped = ungroupedDevices(room)
  return (
    <section className={`${CARD} self-start`} aria-labelledby="room-groups-title">
      {renaming ? (
        <div className="border-b border-border px-5 py-4">
          <h2 id="room-groups-title" className="sr-only">
            {room.name}
          </h2>
          <NameForm
            id="rename-room-name"
            label={`Rename ${room.name}`}
            submitLabel="Save"
            savingLabel="Saving…"
            initialName={room.name}
            schema={roomFormSchema}
            onSubmit={async (name) => {
              await onRenameRoom(room, name)
              setRenaming(false)
            }}
            onCancel={() => setRenaming(false)}
          />
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 id="room-groups-title" className="text-lg font-semibold tracking-[-0.01em]">
              {room.name}
            </h2>
            <p className="text-small text-muted">
              {floor.name} · {plural(room.devices.length, 'device')} · a device is in at most one group
            </p>
          </div>
          {canEdit && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className={buttonClass({ variant: 'ghost', size: 'sm' })} onClick={() => setRenaming(true)}>
                <Icon name="edit" size={14} />
                Rename
              </button>
              {!creating && (
                <button type="button" className={buttonClass({ size: 'sm' })} onClick={onNewGroup}>
                  <Icon name="plus" size={14} />
                  New group
                </button>
              )}
            </div>
          )}
        </div>
      )}
      <div className="flex flex-col gap-4 p-5">
        {groups.length === 0 && !creating && <p className="text-small text-muted">No groups in this room yet.</p>}
        {groups.map((node) => (
          <GroupNode
            key={node.group.id}
            node={node}
            room={room}
            ungrouped={ungrouped}
            canEdit={canEdit}
            busy={busy}
            onRemove={onRemove}
            onRename={onRenameGroup}
            onMove={onMoveGroup}
            onCreateSubgroup={onCreateGroup}
            onAddDevices={onAddDevices}
            onDelete={onDeleteGroup}
          />
        ))}
        {creating && <NewGroupForm devices={ungrouped} onSubmit={onCreateGroup} onCancel={onCancel} />}
        {room.devices.length > 0 && (
          <p className="text-small text-muted">
            {ungrouped.length === 0
              ? 'Every device is in a group.'
              : `Ungrouped: ${ungrouped.map((d) => d.name).join(', ')}`}
          </p>
        )}
        {room.devices.length === 0 && <p className="text-small text-muted">This room has no devices yet.</p>}
      </div>
      {canEdit && (
        <div className="border-t border-border px-5 py-4">
          <DeleteRoom room={room} busy={busy} onDelete={onDeleteRoom} />
        </div>
      )}
    </section>
  )
}
