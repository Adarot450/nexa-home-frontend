import { useState } from 'react'
import { firstName, formatShortTime, formatToday, greeting, sentenceCase } from '../../lib/dashboard.js'
import Icon from '../ui/Icon.jsx'
import { OVERLINE, buttonClass } from '../ui/styles.js'

// Page head: date, greeting, a one-line health summary, and (owners/members) Undo, Redo (after an
// undo, see useUndoRedo) and Good Night.

function healthLine({ total, online, faults, offline }) {
  if (total === 0) return 'No devices yet.'
  const problems = []
  if (faults) problems.push(`${faults} ${faults === 1 ? 'fault' : 'faults'}`)
  if (offline) problems.push(`${offline} offline`)
  const head = `${online} of ${total} devices online`
  return problems.length
    ? `${head} · ${problems.join(' · ')} · everything else is healthy.`
    : `${head} · everything is healthy.`
}

export default function DashboardHeader({
  userName,
  health,
  subtitle,
  lastCommand,
  onUndo,
  nextRedo,
  onRedo,
  onGoodNight,
  busy,
}) {
  // The page's date and greeting, fixed when it mounts.
  const [now] = useState(() => new Date())
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-col gap-1.5">
        <span className={OVERLINE}>{formatToday(now)}</span>
        <h1 className="text-[28px] leading-[1.15] font-[650] tracking-[-0.015em]">
          {greeting(now)}, {firstName(userName)}
        </h1>
        <p className="text-muted">{subtitle ?? healthLine(health)}</p>
      </div>
      {onGoodNight && (
        <div className="flex flex-wrap items-center gap-3">
          {lastCommand && (
            <button
              type="button"
              className={buttonClass()}
              onClick={onUndo}
              disabled={busy}
              title={`Last command at ${formatShortTime(lastCommand.at)}`}
            >
              <Icon name="undo" size={16} />
              Undo “{sentenceCase(lastCommand.command)}”
            </button>
          )}
          {nextRedo && (
            <button type="button" className={buttonClass()} onClick={onRedo} disabled={busy}>
              <Icon name="redo" size={16} />
              Redo “{sentenceCase(nextRedo)}”
            </button>
          )}
          <button
            type="button"
            className={buttonClass({ variant: 'dark' })}
            onClick={onGoodNight}
            disabled={busy}
          >
            <Icon name="moon" size={16} />
            Good Night
          </button>
        </div>
      )}
    </div>
  )
}
