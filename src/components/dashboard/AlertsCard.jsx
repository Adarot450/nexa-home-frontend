import { Link } from 'react-router'
import { formatShortTime } from '../../lib/dashboard.js'
import Icon from '../ui/Icon.jsx'
import SeverityBadge from '../ui/SeverityBadge.jsx'
import { CARD, TEXT_LINK } from '../ui/styles.js'

// Compact list of open alerts. `viewOnly` (guests) swaps the Alerts-center link for a
// "View only" note, since guests can't acknowledge or resolve.

const MAX_SHOWN = 5

function alertStatus(alert) {
  if (alert.escalated && !alert.acknowledged) return 'escalated · not acknowledged'
  return alert.acknowledged ? 'acknowledged' : 'not acknowledged'
}

export default function AlertsCard({ alerts, viewOnly = false }) {
  const shown = alerts.slice(0, MAX_SHOWN)
  return (
    <section className={CARD} aria-labelledby="open-alerts-title">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 id="open-alerts-title" className="text-sm font-semibold">
          {viewOnly ? 'Alerts' : 'Open alerts'}
        </h2>
        {viewOnly ? (
          <span className="flex items-center gap-1.5 text-small text-muted">
            <Icon name="eye" size={14} />
            View only
          </span>
        ) : (
          <Link to="/alerts" className={TEXT_LINK}>
            Alerts center
          </Link>
        )}
      </div>
      <ul className="px-5 py-1">
        {shown.length === 0 && <li className="py-3 text-small text-muted">No open alerts.</li>}
        {shown.map((alert) => (
          <li key={alert.id} className="flex items-center gap-3 border-b border-border py-3 last:border-b-0">
            <SeverityBadge severity={alert.severity} />
            <div className="min-w-0 flex-auto">
              <div className="text-small font-semibold">{alert.message}</div>
              <div className="text-caption text-muted">
                {formatShortTime(alert.createdAt)} · {alertStatus(alert)}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {alerts.length > MAX_SHOWN && (
        <p className="border-t border-border px-5 py-3 text-small text-muted">
          {alerts.length - MAX_SHOWN} more in the Alerts center
        </p>
      )}
    </section>
  )
}
