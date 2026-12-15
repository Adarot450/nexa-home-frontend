import { plural } from '../../lib/devices.js'
import { deviceIcon } from '../../lib/dashboard.js'
import { StatusBadge } from '../devices/DeviceControls.jsx'
import Icon from '../ui/Icon.jsx'
import { buttonClass } from '../ui/styles.js'

// One group in Rooms & groups: its name, its devices (with Remove for owners and members)
// and its subgroups, nested inside it. `node` comes from groupTree() in lib/rooms.js.

function summary(node) {
  const parts = [plural(node.devices.length, 'device')]
  if (node.children.length) parts.push(plural(node.children.length, 'subgroup'))
  return parts.join(' · ')
}

export default function GroupNode({ node, parentName, canEdit, busy, onRemove }) {
  const { group, devices, children } = node
  const nested = Boolean(parentName)
  return (
    <section
      aria-label={group.name}
      className={`flex flex-col overflow-hidden border border-border ${nested ? 'rounded-xl' : 'rounded-[14px]'}`}
    >
      <div className={`flex items-center gap-2.5 bg-surface-2 ${nested ? 'px-3.5 py-2.5' : 'px-4 py-3'}`}>
        <Icon name="folder" size={16} className={nested ? 'text-muted' : 'text-accent'} />
        <h3 className="min-w-0 flex-auto truncate text-sm font-semibold">{group.name}</h3>
        <span className={`${nested ? 'text-caption' : 'text-small'} text-muted`}>
          {nested ? `child of ${parentName}` : summary(node)}
        </span>
      </div>
      {devices.length === 0 && children.length === 0 && (
        <p className="border-t border-border px-4 py-2.5 pl-11 text-small text-muted">No devices in this group.</p>
      )}
      <ul>
        {devices.map((device) => (
          <li
            key={device.id}
            className={`flex items-center gap-2.5 border-t border-border py-2.5 ${nested ? 'px-3.5' : 'pr-4 pl-11'}`}
          >
            <Icon name={deviceIcon(device)} size={16} className="text-muted" />
            <span className="min-w-0 flex-auto truncate text-small">{device.name}</span>
            {!nested && <StatusBadge status={device.status} />}
            {canEdit && (
              <button
                type="button"
                className={buttonClass({ variant: 'ghost', size: 'sm' })}
                aria-label={`Remove ${device.name} from ${group.name}`}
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
      {children.length > 0 && (
        <div className={`flex flex-col gap-2.5 pb-3.5 ${nested ? 'mx-3.5' : 'mr-4 ml-11'}`}>
          {children.map((child) => (
            <GroupNode
              key={child.group.id}
              node={child}
              parentName={group.name}
              canEdit={canEdit}
              busy={busy}
              onRemove={onRemove}
            />
          ))}
        </div>
      )}
    </section>
  )
}
