import { alertIcon, formatAlertTime } from '../../lib/alerts.js'
import Icon from '../ui/Icon.jsx'
import SeverityBadge from '../ui/SeverityBadge.jsx'
import { buttonClass, CARD } from '../ui/styles.js'

// Alerts center's list (design: Alerts center › alert rows). Each alert shows its severity,
// escalation and resolved state, when it was raised, who acknowledged or resolved it and where
// its device is. Owners and members get Acknowledge / Resolve; `viewOnly` (guests) hides them.
// `members` maps a user id to the member, `locations` a device id to "Room · Floor".

const ICON_TILE = {
  CRITICAL: 'bg-critical text-on-critical',
  WARNING: 'bg-warning-soft text-warning',
  INFO: 'bg-info-soft text-info',
}

const BADGE = 'inline-flex h-5.5 items-center gap-1.5 rounded-md px-2 text-[11px] font-[650] tracking-[0.05em]'

// The backend writes "system" (or nothing) when it closes an alert itself, i.e. when the
// device came back from FAULT or OFFLINE.
const SYSTEM = 'system'

function memberName(members, userId) {
  if (!userId || userId === SYSTEM) return null
  return members.get(userId)?.name ?? 'a former member'
}

// The grey lines under the title: raised, escalation, acknowledged / resolved, location.
function AlertMeta({ alert, members, location, now }) {
  const acknowledgedBy = memberName(members, alert.acknowledgedBy)
  const resolvedBy = memberName(members, alert.resolvedBy)
  let resolution = null
  if (alert.resolved) {
    const at = alert.resolvedAt ? ` · ${formatAlertTime(alert.resolvedAt, now)}` : ''
    if (!resolvedBy) resolution = `Resolved automatically when the device came back${at}`
    else if (acknowledgedBy === resolvedBy) resolution = `Acknowledged and resolved by ${resolvedBy}${at}`
    else resolution = `${acknowledgedBy ? `Acknowledged by ${acknowledgedBy} · ` : ''}Resolved by ${resolvedBy}${at}`
  }

  return (
    <div className="mt-1 flex flex-wrap gap-x-3.5 gap-y-1.5 text-xs text-muted">
      <span>Raised {formatAlertTime(alert.createdAt, now)}</span>
      {alert.escalated && !alert.resolved && !alert.acknowledged && (
        <span>Not acknowledged in time → sent to every member</span>
      )}
      {!alert.resolved && acknowledgedBy && <span>Acknowledged by {acknowledgedBy}</span>}
      {resolution && <span>{resolution}</span>}
      {location && <span>{location}</span>}
    </div>
  )
}

function AlertActions({ alert, viewOnly, busy, onAcknowledge, onResolve }) {
  if (alert.resolved) return <span className="text-caption text-muted">Closed</span>
  if (viewOnly) return null
  const urgent = alert.severity === 'CRITICAL' && !alert.acknowledged
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className={buttonClass({ variant: urgent ? 'primary' : 'default', size: 'sm' })}
        disabled={busy || alert.acknowledged}
        onClick={() => onAcknowledge(alert.id)}
      >
        {(urgent || alert.acknowledged) && <Icon name="check" size={14} />}
        {alert.acknowledged ? 'Acknowledged' : 'Acknowledge'}
      </button>
      <button
        type="button"
        className={buttonClass({ size: 'sm' })}
        disabled={busy}
        onClick={() => onResolve(alert.id)}
      >
        Resolve
      </button>
    </div>
  )
}

function AlertRow({ alert, members, location, now, ...actions }) {
  const open = !alert.resolved
  const highlight = open && alert.severity === 'CRITICAL' && !alert.acknowledged
  return (
    <li
      className={`grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3.5 gap-y-3 border-b border-border px-5 py-4 last:border-b-0 sm:grid-cols-[auto_minmax(0,1fr)_auto] ${
        highlight ? 'bg-critical-soft' : ''
      } ${open ? '' : 'opacity-75'}`}
    >
      <span
        className={`grid size-9 place-items-center rounded-input ${open ? ICON_TILE[alert.severity] : 'bg-surface-2 text-muted'}`}
      >
        <Icon name={alertIcon(alert)} />
      </span>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={alert.severity} />
          {alert.escalated && open && (
            <span className={`${BADGE} border-[1.5px] border-critical text-critical`}>
              <Icon name="users" size={14} />
              ESCALATED
            </span>
          )}
          {!open && <span className={`${BADGE} bg-online-soft text-online`}>RESOLVED</span>}
          <h2 className="text-sm font-semibold">{alert.message}</h2>
        </div>
        <AlertMeta alert={alert} members={members} location={location} now={now} />
      </div>
      <div className="col-start-2 sm:col-start-auto">
        <AlertActions alert={alert} {...actions} />
      </div>
    </li>
  )
}

export default function AlertList({ alerts, members, locations, now, ...actions }) {
  return (
    <section className={CARD} aria-label="Alert list">
      <ul>
        {alerts.map((alert) => (
          <AlertRow
            key={alert.id}
            alert={alert}
            members={members}
            location={alert.deviceId ? locations.get(alert.deviceId) : null}
            now={now}
            {...actions}
          />
        ))}
      </ul>
    </section>
  )
}
