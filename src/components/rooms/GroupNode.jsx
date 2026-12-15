import { plural } from '../../lib/devices.js'
import { deviceIcon } from '../../lib/dashboard.js'
import { StatusBadge } from '../devices/DeviceControls.jsx'
import Icon from '../ui/Icon.jsx'
import { buttonClass } from '../ui/styles.js'

// One group in Rooms & groups: its name and its devices, with Remove for owners and members
// (removing the last device deletes the group). `node` comes from roomGroups() in lib/rooms.js.

export default function GroupNode({ node, canEdit, busy, onRemove }) {
  const { group, devices } = node
  const last = devices.length === 1
  return (
    <section aria-label={group.name} className="flex flex-col overflow-hidden rounded-[14px] border border-border">
      <div className="flex items-center gap-2.5 bg-surface-2 px-4 py-3">
        <Icon name="folder" size={16} className="text-accent" />
        <h3 className="min-w-0 flex-auto truncate text-sm font-semibold">{group.name}</h3>
        <span className="text-small text-muted">{plural(devices.length, 'device')}</span>
      </div>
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
    </section>
  )
}
