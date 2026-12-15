import { groupTree, ungroupedDevices } from '../../lib/rooms.js'
import { plural } from '../../lib/devices.js'
import Icon from '../ui/Icon.jsx'
import { CARD, buttonClass } from '../ui/styles.js'
import GroupNode from './GroupNode.jsx'
import NewGroupForm from './NewGroupForm.jsx'

// Rooms & groups › the picked room: its device groups (nested under their parent group),
// the New group form, and the devices that are in no group.

export default function RoomGroups({ room, floor, canEdit, busy, creating, onNewGroup, onCancel, onCreateGroup, onRemove }) {
  const tree = groupTree(room)
  const ungrouped = ungroupedDevices(room)
  return (
    <section className={`${CARD} self-start`} aria-labelledby="room-groups-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 id="room-groups-title" className="text-lg font-semibold tracking-[-0.01em]">
            {room.name}
          </h2>
          <p className="text-small text-muted">
            {floor.name} · {plural(room.devices.length, 'device')} · groups can nest under a parent group
          </p>
        </div>
        {canEdit && !creating && (
          <button type="button" className={buttonClass({ size: 'sm' })} onClick={onNewGroup}>
            <Icon name="plus" size={14} />
            New group
          </button>
        )}
      </div>
      <div className="flex flex-col gap-4 p-5">
        {tree.length === 0 && !creating && <p className="text-small text-muted">No groups in this room yet.</p>}
        {tree.map((node) => (
          <GroupNode key={node.group.id} node={node} canEdit={canEdit} busy={busy} onRemove={onRemove} />
        ))}
        {creating && (
          <NewGroupForm
            key={room.id}
            groups={room.groups}
            devices={ungrouped}
            onSubmit={onCreateGroup}
            onCancel={onCancel}
          />
        )}
        {room.devices.length > 0 && (
          <p className="text-small text-muted">
            {ungrouped.length === 0
              ? 'Every device is in a group.'
              : `Ungrouped: ${ungrouped.map((d) => d.name).join(', ')}`}
          </p>
        )}
        {room.devices.length === 0 && <p className="text-small text-muted">This room has no devices yet.</p>}
      </div>
    </section>
  )
}
