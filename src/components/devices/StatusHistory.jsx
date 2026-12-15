import { useState } from 'react'
import { formatChangedAt, statusChangeText } from '../../lib/devices.js'
import { CARD } from '../ui/styles.js'
import { StatusBadge } from './DeviceControls.jsx'

// Device detail › Status history: the device's status changes, newest first, on a timeline.
// The backend doesn't say who or what caused a change, so lines show its message only.

const DOT_TINT = {
  ONLINE: 'text-online',
  OFF: 'text-off',
  FAULT: 'text-fault',
  OFFLINE: 'text-offline',
}

export default function StatusHistory({ history, limit }) {
  // "Today" / "Yesterday" are relative to when the page opened, like the dashboard greeting.
  const [now] = useState(() => new Date())
  return (
    <section className={CARD} aria-labelledby="history-title">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 id="history-title" className="text-sm font-semibold">
          Status history
        </h2>
        <span className="text-small text-muted">Last {limit} changes</span>
      </div>
      {history.length === 0 ? (
        <p className="p-5 text-small text-muted">No status changes yet.</p>
      ) : (
        <ol className="flex flex-col p-5">
          {history.map((change, index) => (
            <li key={`${change.changedAt}-${change.status}`} className="relative flex gap-3.5 pb-5 last:pb-0">
              {index < history.length - 1 && (
                <span className="absolute top-5 bottom-0 left-[7px] w-px bg-border" aria-hidden="true" />
              )}
              <span className={`mt-1 grid size-3.75 flex-none place-items-center ${DOT_TINT[change.status]}`}>
                <span className="size-2.5 rounded-full bg-current" aria-hidden="true" />
              </span>
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={change.status} />
                  <span className="text-small">{statusChangeText(change)}</span>
                </div>
                <time dateTime={change.changedAt} className="text-caption text-muted">
                  {formatChangedAt(change.changedAt, now)}
                </time>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
