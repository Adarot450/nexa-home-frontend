import { useState } from 'react'
import { plural } from '../../lib/devices.js'
import { deviceIcon } from '../../lib/dashboard.js'
import { parentOptions } from '../../lib/rooms.js'
import { StatusBadge } from '../devices/DeviceControls.jsx'
import { groupNameFormSchema } from '../../schemas/rooms.js'
import Icon from '../ui/Icon.jsx'
import { buttonClass } from '../ui/styles.js'
import AddDevicesForm from './AddDevicesForm.jsx'
import ConfirmBox from './ConfirmBox.jsx'
import GroupMenu from './GroupMenu.jsx'
import MoveGroupForm from './MoveGroupForm.jsx'
import NameForm from './NameForm.jsx'
import NewGroupForm from './NewGroupForm.jsx'

// One group in Rooms & groups: its name, its devices and, nested below, its subgroups (each a
// GroupNode too, at any depth). Owners and members get Remove per device (removing the last one
// deletes the group) and the options (⋯) menu: Rename, Add devices and Add subgroup (both from the
// room's ungrouped devices), Move and Delete group. `node` comes from roomGroups().

export default function GroupNode({
  node,
  room,
  ungrouped,
  canEdit,
  busy,
  onRemove,
  onRename,
  onMove,
  onAddDevices,
  onCreateSubgroup,
  onDelete,
}) {
  const { group, devices, subgroups } = node
  const parents = parentOptions(room, group)
  const last = devices.length === 1
  // null, 'rename', 'move', 'add', 'subgroup' or 'delete': the open inline step.
  const [mode, setMode] = useState(null)
  const close = () => setMode(null)
  const hasNested = subgroups.length > 0 || mode === 'subgroup'
  const hasBody = devices.length > 0 || hasNested || mode !== null
  const subgroupsMoveUp =
    subgroups.length === 1 ? 'Its subgroup moves up to the room.' : `Its ${subgroups.length} subgroups move up to the room.`

  return (
    <section aria-label={group.name} className="flex flex-col rounded-[14px] border border-border">
      <div className={`flex items-center gap-2.5 bg-surface-2 py-2 pr-2 pl-4 ${hasBody ? 'rounded-t-[13px]' : 'rounded-[13px]'}`}>
        <Icon name="folder" size={16} className="text-accent" />
        <h3 className="min-w-0 flex-auto truncate py-1 text-sm font-semibold">{group.name}</h3>
        <span className={`text-small text-muted ${canEdit ? '' : 'pr-2'}`}>
          {plural(devices.length, 'device')}
          {subgroups.length > 0 && ` · ${plural(subgroups.length, 'subgroup')}`}
        </span>
        {canEdit && (
          <GroupMenu
            groupName={group.name}
            canAdd={ungrouped.length > 0}
            canEdit={devices.length > 0}
            canMove={group.parentGroupId !== null || parents.length > 0}
            onRename={() => setMode('rename')}
            onAdd={() => setMode('add')}
            onAddSubgroup={() => setMode('subgroup')}
            onMove={() => setMode('move')}
            onDelete={() => setMode('delete')}
          />
        )}
      </div>
      {mode === 'rename' && (
        <div className="m-3">
          <NameForm
            id={`rename-${group.id}`}
            label={`Rename ${group.name}`}
            submitLabel="Save"
            savingLabel="Saving…"
            initialName={group.name}
            schema={groupNameFormSchema}
            onSubmit={async (name) => {
              await onRename(group, name)
              close()
            }}
            onCancel={close}
          />
        </div>
      )}
      {mode === 'move' && (
        <div className="m-3">
          <MoveGroupForm
            group={group}
            room={room}
            parents={parents}
            onSubmit={async (parentGroupId) => {
              await onMove(group, parentGroupId)
              close()
            }}
            onCancel={close}
          />
        </div>
      )}
      {mode === 'delete' && (
        <ConfirmBox
          className="m-3"
          title={`Delete ${group.name}?`}
          detail={[
            devices.length > 0 &&
              `Its ${plural(devices.length, 'device')} ${devices.length === 1 ? 'stays' : 'stay'} in the room, ungrouped.`,
            subgroups.length > 0 && subgroupsMoveUp,
          ]
            .filter(Boolean)
            .join(' ')}
          confirmLabel="Delete group"
          busy={busy}
          onConfirm={() => onDelete(group)}
          onCancel={close}
        />
      )}
      <ul>
        {devices.map((device) => (
          <li key={device.id} className="flex items-center gap-2.5 border-t border-border py-2.5 pr-4 pl-11">
            <Icon name={deviceIcon(device)} size={16} className="text-muted" />
            <span className="min-w-0 flex-auto truncate text-small">{device.name}</span>
            <StatusBadge status={device.status} />
            {canEdit && (
              <button
                type="button"
                className={buttonClass({ variant: 'ghost', size: 'sm' })}
                aria-label={
                  last
                    ? `Remove ${device.name} and delete ${group.name}, its last device`
                    : `Remove ${device.name} from ${group.name}`
                }
                title={
                  last
                    ? `Its last device: the group is deleted too.${subgroups.length > 0 ? ` ${subgroupsMoveUp}` : ''}`
                    : undefined
                }
                disabled={busy}
                onClick={() => onRemove(group, device)}
              >
                <Icon name="x" size={14} />
                Remove
              </button>
            )}
          </li>
        ))}
      </ul>
      {mode === 'add' && (
        <div className={hasNested ? '' : 'overflow-hidden rounded-b-[13px]'}>
          <AddDevicesForm
            group={group}
            devices={ungrouped}
            onSubmit={async (deviceIds) => {
              await onAddDevices(group, deviceIds)
              close()
            }}
            onCancel={close}
          />
        </div>
      )}
      {hasNested && (
        <div className="flex flex-col gap-3 border-t border-border py-3 pr-3 pl-5">
          {subgroups.map((child) => (
            <GroupNode
              key={child.group.id}
              node={child}
              room={room}
              ungrouped={ungrouped}
              canEdit={canEdit}
              busy={busy}
              onRemove={onRemove}
              onRename={onRename}
              onMove={onMove}
              onAddDevices={onAddDevices}
              onCreateSubgroup={onCreateSubgroup}
              onDelete={onDelete}
            />
          ))}
          {mode === 'subgroup' && (
            <NewGroupForm
              parent={group}
              devices={ungrouped}
              onSubmit={async (body) => {
                await onCreateSubgroup(body, group)
                close()
              }}
              onCancel={close}
            />
          )}
        </div>
      )}
    </section>
  )
}
