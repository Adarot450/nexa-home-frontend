import { describeCommand, formatCommandTime } from '../../lib/history.js'
import Avatar from '../ui/Avatar.jsx'
import Icon from '../ui/Icon.jsx'
import RoleBadge from '../ui/RoleBadge.jsx'
import { buttonClass, CARD } from '../ui/styles.js'

// Command history's table: command, who ran it, when, the devices it touched, and Undo on the
// latest command (the top of the backend's undo stack, `isLatest`). Each command has the props
// { description, userId, at, deviceIds }; `members` and `devices` map ids to names.

const CHIP = 'inline-flex h-6 items-center rounded-md bg-surface-2 px-2 text-caption font-medium whitespace-nowrap'
const CELL = 'px-4 py-3 align-middle'

function CommandCell({ command, isLatest }) {
  const { title, icon, inverted } = describeCommand(command.description)
  const tile = inverted ? 'bg-ink text-bg' : isLatest ? 'bg-surface' : 'bg-surface-2'
  return (
    <th scope="row" className={`${CELL} text-left font-medium`}>
      <div className="flex items-center gap-2.5">
        <span className={`grid size-8 flex-none place-items-center rounded-lg ${tile}`}>
          <Icon name={icon} size={14} />
        </span>
        <div className="min-w-0">
          <div className="font-semibold">{title}</div>
          {isLatest && <div className="text-caption text-muted">Latest command</div>}
        </div>
      </div>
    </th>
  )
}

function WhoCell({ member }) {
  if (!member) return <td className={`${CELL} text-muted`}>Former member</td>
  return (
    <td className={CELL}>
      <div className="flex items-center gap-2">
        <Avatar name={member.name} role={member.role} size="sm" />
        {member.name}
        {member.role === 'GUEST' && <RoleBadge role="GUEST" />}
      </div>
    </td>
  )
}

// Up to three devices by name (two chips and "+1"); more are counted.
function DevicesCell({ deviceIds, devices }) {
  if (deviceIds.length > 3) {
    return <td className={`${CELL} text-small text-muted`}>{deviceIds.length} devices</td>
  }
  const shown = deviceIds.length === 3 ? deviceIds.slice(0, 2) : deviceIds
  return (
    <td className={CELL}>
      <div className="flex flex-wrap items-center gap-1.5">
        {shown.map((id) => (
          <span key={id} className={CHIP}>
            {devices.get(id)?.name ?? 'Removed device'}
          </span>
        ))}
        {shown.length < deviceIds.length && <span className="text-small text-muted">+1</span>}
      </div>
    </td>
  )
}

export default function CommandTable({ commands, latest, members, devices, now, busy, onUndo }) {
  return (
    <section className={`${CARD} overflow-x-auto`}>
      <table className="w-full min-w-[880px] border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-border text-left text-caption font-semibold tracking-[0.04em] text-muted uppercase">
            <th scope="col" className={`${CELL} w-[36%]`}>Command</th>
            <th scope="col" className={`${CELL} w-[16%]`}>Who</th>
            <th scope="col" className={`${CELL} w-[13%]`}>When</th>
            <th scope="col" className={`${CELL} w-[21%]`}>Devices affected</th>
            <th scope="col" className={`${CELL} w-[14%] text-right`}>Undo</th>
          </tr>
        </thead>
        <tbody>
          {commands.map((command) => {
            const isLatest = command === latest
            return (
              <tr
                key={`${command.at}-${command.description}`}
                className={`border-b border-border last:border-b-0 ${isLatest ? 'bg-accent-soft' : ''}`}
              >
                <CommandCell command={command} isLatest={isLatest} />
                <WhoCell member={members.get(command.userId)} />
                <td className={`${CELL} font-num tabular-nums`}>
                  <time dateTime={command.at}>{formatCommandTime(command.at, now)}</time>
                </td>
                <DevicesCell deviceIds={command.deviceIds} devices={devices} />
                <td className={`${CELL} text-right`}>
                  {isLatest ? (
                    <button
                      type="button"
                      className={buttonClass({ variant: 'primary', size: 'sm' })}
                      disabled={busy}
                      onClick={onUndo}
                    >
                      <Icon name="undo" size={14} />
                      Undo
                    </button>
                  ) : (
                    <span className="text-caption text-faint">
                      <span aria-hidden="true">–</span>
                      <span className="sr-only">Not undoable</span>
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
