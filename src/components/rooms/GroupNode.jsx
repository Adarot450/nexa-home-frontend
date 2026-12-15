import { useState } from 'react'
import { plural } from '../../lib/devices.js'
import { deviceIcon } from '../../lib/dashboard.js'
import { StatusBadge } from '../devices/DeviceControls.jsx'
import { groupNameFormSchema } from '../../schemas/rooms.js'
import Icon from '../ui/Icon.jsx'
import { buttonClass } from '../ui/styles.js'
import AddDevicesForm from './AddDevicesForm.jsx'
import ConfirmBox from './ConfirmBox.jsx'
import GroupMenu from './GroupMenu.jsx'
import NameForm from './NameForm.jsx'

// One group in Rooms & groups: its name and its devices. Owners and members get Remove per
// device (removing the last one deletes the group) and the options (⋯) menu: Rename, Add
// devices (from the room's ungrouped devices) and Delete group. `node` comes from roomGroups().

export default function GroupNode({ node, ungrouped, canEdit, busy, onRemove, onRename, onAddDevices, onDelete }) {
  const { group, devices } = node
  const last = devices.length === 1
  // null, 'rename', 'add' or 'delete': the open inline step.
  const [mode, setMode] = useState(null)
  const close = () => setMode(null)

  return (
    <section aria-label={group.name} className="flex flex-col rounded-[14px] border border-border">
      <div className={`flex items-center gap-2.5 bg-surface-2 py-2 pr-2 pl-4 ${mode === 'add' || devices.length > 0 ? 'rounded-t-[13px]' : 'rounded-[13px]'}`}>
        <Icon name="folder" size={16} className="text-accent" />
        <h3 className="min-w-0 flex-auto truncate py-1 text-sm font-semibold">{group.name}</h3>
        <span className={`text-small text-muted ${canEdit ? '' : 'pr-2'}`}>{plural(devices.length, 'device')}</span>
        {canEdit && (
          <GroupMenu
            groupName={group.name}
            canAdd={ungrouped.length > 0}
            onRename={() => setMode('rename')}
            onAdd={() => setMode('add')}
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
      {mode === 'delete' && (
        <ConfirmBox
          className="m-3"
          title={`Delete ${group.name}?`}
          detail={`Its ${plural(devices.length, 'device')} stay in the room, ungrouped.`}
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
                title={last ? 'Its last device: the group is deleted too' : undefined}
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
        <div className="overflow-hidden rounded-b-[13px]">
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
    </section>
  )
}
