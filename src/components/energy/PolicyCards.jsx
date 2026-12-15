import { formatKwh, policyInfo, savingsPercent, sortPolicies } from '../../lib/energy.js'
import Icon from '../ui/Icon.jsx'
import { buttonClass, CARD } from '../ui/styles.js'

// The energy policy cards (design: Energy › Energy policy): one per available policy, the active
// one outlined with its estimated day; the others show their saving against Comfort and a Switch
// button. `awayOffCount` = devices Away would switch off now.

const BADGE = 'inline-flex h-5.5 flex-none items-center rounded-md px-2 text-[11px] font-[650] tracking-[0.05em]'
const ICON_TILE = 'grid size-9 flex-none place-items-center rounded-[11px]'

function PolicyCard({ name, active, estimate, saves, awayOffCount, busy, onSwitch }) {
  const { label, icon, effects } = policyInfo(name)
  const lines =
    name === 'AWAY' && !active
      ? [...effects, `${awayOffCount} ${awayOffCount === 1 ? 'device' : 'devices'} on now would turn off`]
      : effects
  const tint = active
    ? 'bg-accent-soft text-accent'
    : name === 'COMFORT'
      ? 'bg-surface-2'
      : 'bg-online-soft text-online'

  return (
    <div
      className={`${CARD} flex flex-col gap-3.5 ${active ? 'border-2 border-accent p-[19px] ring-4 ring-accent-soft' : 'p-5'}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className={`${ICON_TILE} ${tint}`}>
            <Icon name={icon} />
          </span>
          <h3 className="text-base font-[650]">{label}</h3>
        </div>
        {active ? (
          <span className={`${BADGE} bg-accent text-accent-ink`}>ACTIVE</span>
        ) : (
          saves !== null && <span className={`${BADGE} bg-online-soft text-online`}>SAVES {saves}%</span>
        )}
      </div>
      {lines.length > 0 && (
        <ul className="m-0 flex list-disc flex-col gap-1 pl-4.5 text-small">
          {lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      <div className="mt-auto">
        {active ? (
          estimate && (
            <p className="text-small text-muted tabular-nums">
              ≈ {formatKwh(estimate.dailyKwh)} kWh · EGP {estimate.dailyCostEgp.toFixed(2)} / day
            </p>
          )
        ) : (
          <button
            type="button"
            className={`${buttonClass({ variant: name === 'ECO' ? 'primary' : 'default' })} w-full`}
            disabled={busy}
            onClick={() => onSwitch(name)}
          >
            Switch to {label}
          </button>
        )}
      </div>
    </div>
  )
}

export default function PolicyCards({ policy, compare, awayOffCount, busy, onSwitch }) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby="energy-policy-h">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="energy-policy-h" className="text-base font-[650]">
          Energy policy
        </h2>
        <span className="text-small text-muted">
          Switching changes devices right away · you can undo it · faulty and offline devices are skipped
        </span>
      </div>
      <p className="flex items-start gap-2 text-small text-muted">
        <Icon name="info" size={16} className="mt-px flex-none" />
        Comfort and Eco only change settings (AC temperature, light brightness); they never turn devices on or off. Only
        Away turns devices off, and switching back from Away doesn’t turn them on again.
      </p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {sortPolicies(policy.available).map((name) => (
          <PolicyCard
            key={name}
            name={name}
            active={name === policy.active}
            estimate={compare.find((c) => c.policy === name)}
            saves={savingsPercent(compare, name)}
            awayOffCount={awayOffCount}
            busy={busy}
            onSwitch={onSwitch}
          />
        ))}
      </div>
    </section>
  )
}
