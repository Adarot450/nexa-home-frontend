import { describeCommand, formatCommandTime } from '../../lib/history.js'
import Avatar from '../ui/Avatar.jsx'
import Icon from '../ui/Icon.jsx'
import RoleBadge from '../ui/RoleBadge.jsx'
import { buttonClass, CARD } from '../ui/styles.js'

// Command history's table: command, who ran it, when, and Undo on the latest command (the top
// of the backend's undo stack, `isLatest`). Each command has the props { command, userId, at };
// `members` maps user ids to members.

const CELL = 'px-4 py-3 align-middle'

function CommandCell({ command, isLatest }) {
  const { title, icon, inverted } = describeCommand(command.command)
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

export default function CommandTable({ commands, latest, members, now, busy, onUndo }) {
  return (
    <section className={`${CARD} overflow-x-auto`}>
      <table className="w-full min-w-[680px] border-collapse text-[13px]">
        <thead>
          <tr className="border-b border-border text-left text-caption font-semibold tracking-[0.04em] text-muted uppercase">
            <th scope="col" className={`${CELL} w-[48%]`}>Command</th>
            <th scope="col" className={`${CELL} w-[22%]`}>Who</th>
            <th scope="col" className={`${CELL} w-[16%]`}>When</th>
            <th scope="col" className={`${CELL} w-[14%] text-right`}>Undo</th>
          </tr>
        </thead>
        <tbody>
          {commands.map((command) => {
            const isLatest = command === latest
            return (
              <tr
                key={`${command.at}-${command.command}`}
                className={`border-b border-border last:border-b-0 ${isLatest ? 'bg-accent-soft' : ''}`}
              >
                <CommandCell command={command} isLatest={isLatest} />
                <WhoCell member={members.get(command.userId)} />
                <td className={`${CELL} font-num tabular-nums`}>
                  <time dateTime={command.at}>{formatCommandTime(command.at, now)}</time>
                </td>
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
