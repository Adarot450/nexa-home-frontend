import { formatWatts } from '../../lib/dashboard.js'
import { plural } from '../../lib/devices.js'
import { attentionBadge, householdOverview } from '../../lib/households.js'
import { initials } from '../../lib/initials.js'
import { HOUSEHOLD_TINT } from '../../lib/roles.js'
import { StatusBadge } from '../devices/DeviceControls.jsx'
import RoleBadge from '../ui/RoleBadge.jsx'
import SeverityBadge from '../ui/SeverityBadge.jsx'

// One household on Your households (design: Household switcher + create › household card):
// its mark, role, size, live draw and what needs attention. The current one is outlined in the
// accent. The whole card is a button that
// makes it the current household (`onSelect`). `entry` = { floors, alerts }, { error }, or
// undefined while loading (see useHouseholdsOverview).

function Attention({ badge }) {
  if (!badge) return null
  if (badge.kind === 'CRITICAL') return <SeverityBadge severity="CRITICAL">{badge.count} CRITICAL</SeverityBadge>
  return (
    <span className="flex items-center gap-1.5">
      <span className="text-caption font-semibold text-muted">{badge.count}</span>
      <StatusBadge status={badge.kind} />
    </span>
  )
}

function Details({ household, entry }) {
  if (!entry) return <p className="text-small text-muted">Loading…</p>
  if (entry.error) return <p className="text-small text-muted">Couldn’t load its devices.</p>

  const overview = householdOverview(entry.floors, entry.alerts)
  return (
    <>
      <p className="text-small text-muted">
        {plural(overview.floors, 'floor')} · {plural(overview.rooms, 'room')} · {plural(overview.devices, 'device')}
      </p>
      <div className="flex min-h-5.5 items-center justify-between gap-3 text-small">
        {household.myRole === 'GUEST' ? (
          <span className="text-muted">Energy hidden for guests</span>
        ) : (
          <span className="font-num text-lg font-semibold tabular-nums">
            {formatWatts(overview.watts)}
            <small className="ml-0.5 text-small font-medium text-muted">W</small>
          </span>
        )}
        <Attention badge={attentionBadge(overview)} />
      </div>
    </>
  )
}

export default function HouseholdCard({ household, entry, isCurrent, onSelect }) {
  return (
    <button
      type="button"
      aria-current={isCurrent ? 'true' : undefined}
      onClick={() => onSelect(household.id)}
      className={`flex cursor-pointer flex-col gap-3.5 rounded-card bg-surface text-left text-ink shadow-e1 hover:shadow-e2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        isCurrent ? 'border-2 border-accent p-[19px]' : 'border border-border p-5'
      }`}
    >
      <span className="flex w-full items-center justify-between">
        <span
          className={`grid size-11 place-items-center rounded-xl text-[15px] font-bold ${HOUSEHOLD_TINT[household.myRole]}`}
          aria-hidden="true"
        >
          {initials(household.name)}
        </span>
        <RoleBadge role={household.myRole} />
      </span>
      <span className="flex w-full flex-col gap-1">
        <span className="truncate text-base font-[650]">
          {household.name}
          {isCurrent && <span className="sr-only"> (current)</span>}
        </span>
        <Details household={household} entry={entry} />
      </span>
    </button>
  )
}
