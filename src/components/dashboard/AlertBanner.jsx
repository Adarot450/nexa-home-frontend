import { Link } from 'react-router'
import { formatTime } from '../../lib/dashboard.js'
import Icon from '../ui/Icon.jsx'
import SeverityBadge from '../ui/SeverityBadge.jsx'
import { buttonClass } from '../ui/styles.js'

// Top-of-page notice for the newest critical alert (design: Dashboard › critical banner).
// Not acknowledged → red banner with Acknowledge (owners and members only).
// Acknowledged but not resolved → a quiet status row pointing to the Alerts center.
// `onView(alertId)` runs when "View alert" is followed (the dashboard marks the alert's
// notifications as read).

export function CriticalAlertBanner({ alert, canAcknowledge, onAcknowledge, onView, busy }) {
  const title = alert.escalated
    ? 'ESCALATED · Critical alert sent to every member'
    : `CRITICAL · ${alert.message}`
  const status = alert.escalated
    ? 'not acknowledged in time, so every member was notified'
    : 'not acknowledged yet. Every member is notified if nobody acknowledges it'

  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3.5 rounded-[14px] bg-critical px-4.5 py-3.5 text-on-critical"
    >
      <Icon name="critical" size={24} />
      <div className="min-w-0 flex-auto">
        <div className="text-[14.5px] font-bold">{title}</div>
        <div className="text-small opacity-90">
          {alert.escalated && `${alert.message} · `}raised {formatTime(alert.createdAt)} · {status}
        </div>
      </div>
      <Link
        to="/alerts"
        onClick={() => onView(alert.id)}
        className={buttonClass({ variant: 'onCritical', size: 'sm' })}
      >
        View alert
      </Link>
      {canAcknowledge && (
        <button
          type="button"
          className={buttonClass({ variant: 'onCriticalSolid', size: 'sm' })}
          onClick={() => onAcknowledge(alert.id)}
          disabled={busy}
        >
          <Icon name="check" size={16} />
          Acknowledge
        </button>
      )}
    </div>
  )
}

export function AcknowledgedAlertNotice({ alert, byYou }) {
  return (
    <div
      role="status"
      className="flex flex-wrap items-center gap-3 rounded-[14px] border border-border bg-surface px-4 py-3"
    >
      <SeverityBadge severity="CRITICAL" />
      <span className="min-w-0 flex-auto text-small">
        <b>{alert.message}</b> · acknowledged{byYou ? ' by you' : ''}. Still open until resolved.
      </span>
      <Link to="/alerts" className={buttonClass({ size: 'sm' })}>
        Resolve in Alerts
      </Link>
    </div>
  )
}
