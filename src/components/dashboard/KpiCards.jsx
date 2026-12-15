import { Link } from 'react-router'
import { POLICY_INFO, countBySeverity, formatWatts } from '../../lib/dashboard.js'
import Icon from '../ui/Icon.jsx'
import SeverityBadge from '../ui/SeverityBadge.jsx'
import { CARD, OVERLINE } from '../ui/styles.js'

// The four stat tiles under the page head: power now, open alerts, energy policy, today's energy.

const TILE = `${CARD} flex flex-col gap-1.5 p-5`
const LINK_TILE = `${TILE} text-ink hover:border-border-strong`
const VALUE = 'font-num text-[30px] leading-[1.05] font-semibold tracking-[-0.02em] tabular-nums'
const UNIT = 'ml-[3px] text-[15px] font-medium text-muted'

export default function KpiCards({ houseWatts, live, openAlerts, policy, energy }) {
  const counts = countBySeverity(openAlerts)
  const policyInfo = policy ? (POLICY_INFO[policy.active] ?? { label: policy.active, icon: 'zap' }) : null

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 wide:grid-cols-4">
      <div className={TILE}>
        <div className="flex items-center justify-between gap-3">
          <span className={OVERLINE}>{live ? 'Live power' : 'Power now'}</span>
          {live && (
            <span className="flex items-center gap-1.5 text-small text-online">
              <span className="relative size-2 rounded-full bg-current" aria-hidden="true">
                <span className="absolute -inset-1 animate-live-ping rounded-full border-2 border-current" />
              </span>
              live
            </span>
          )}
        </div>
        <div className={VALUE}>
          {formatWatts(houseWatts)}
          <small className={UNIT}>W</small>
        </div>
        <span className="text-small text-muted">
          {live ? 'Across every floor, updating as devices report' : 'Across every floor, as of the last refresh'}
        </span>
      </div>

      <Link to="/alerts" className={LINK_TILE}>
        <span className={OVERLINE}>Open alerts</span>
        <div className={VALUE}>{openAlerts.length}</div>
        <div className="flex flex-wrap gap-1.5">
          {counts.CRITICAL > 0 && (
            <SeverityBadge severity="CRITICAL">{counts.CRITICAL} CRITICAL</SeverityBadge>
          )}
          {counts.WARNING > 0 && <SeverityBadge severity="WARNING">{counts.WARNING} WARNING</SeverityBadge>}
          {counts.INFO > 0 && <SeverityBadge severity="INFO">{counts.INFO} INFO</SeverityBadge>}
          {openAlerts.length === 0 && <span className="text-small text-muted">All clear</span>}
        </div>
      </Link>

      {policyInfo && (
        <Link to="/energy" className={LINK_TILE}>
          <span className={OVERLINE}>Energy policy</span>
          <div className="mt-0.5 flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-[11px] bg-accent-soft text-accent">
              <Icon name={policyInfo.icon} />
            </span>
            <span className="text-[22px] font-[650]">{policyInfo.label}</span>
          </div>
          {policyInfo.summary && <span className="text-small text-muted">{policyInfo.summary}</span>}
        </Link>
      )}

      {energy && (
        <Link to="/energy" className={LINK_TILE}>
          <span className={OVERLINE}>Today so far</span>
          <div className={VALUE}>
            {energy.kwh.toFixed(1)}
            <small className={UNIT}>kWh</small>
          </div>
          <span className="text-small text-muted">
            EGP {energy.costEgp.toFixed(2)}
            {energy.comparison && ` · ${energy.comparison}`}
          </span>
        </Link>
      )}
    </div>
  )
}
