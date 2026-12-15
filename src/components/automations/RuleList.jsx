import { Link } from 'react-router'
import { cooldownText } from '../../lib/automations.js'
import { formatChangedAt } from '../../lib/devices.js'
import { PowerSwitch } from '../devices/DeviceControls.jsx'
import Icon from '../ui/Icon.jsx'
import { CARD, buttonClass } from '../ui/styles.js'
import { ResultBadge } from './RuleBadges.jsx'
import RuleSummary from './RuleSummary.jsx'

// Automations › the rules card: each rule with its enable switch, its When / If / Then summary
// (the name opens the editor) and its latest run. `latestRuns` maps a rule id to its newest run
// among the loaded history; a rule without one hasn't fired recently.

function LastRun({ run, cooldownSeconds, now }) {
  return (
    <div className="flex flex-col items-end gap-1 text-right">
      {run && <ResultBadge result={run.result} />}
      <span className="text-caption text-muted">
        {run ? (
          <time dateTime={run.firedAt}>{formatChangedAt(run.firedAt, now)}</time>
        ) : (
          'no recent runs'
        )}
        {' · '}
        {cooldownText(cooldownSeconds)}
      </span>
    </div>
  )
}

function EmptyRules() {
  return (
    <section className={`${CARD} flex flex-col items-center gap-2.5 px-6 py-10 text-center`}>
      <span className="mb-1 grid size-14 place-items-center rounded-card bg-surface-2 text-muted">
        <Icon name="automations" size={24} />
      </span>
      <h2 className="text-sm font-semibold">No automations</h2>
      <p className="text-small text-muted">Rules react to readings, times and device events: When, If, Then.</p>
      <Link to="/automations/new" className={buttonClass({ variant: 'primary', size: 'sm' })}>
        Create a rule
      </Link>
    </section>
  )
}

export default function RuleList({ rules, latestRuns, devices, now, busy, onToggle }) {
  if (rules.length === 0) return <EmptyRules />
  return (
    <section className={CARD} aria-label="Rules">
      <ul>
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={`grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-2 border-b border-border px-5 py-4 last:border-b-0 sm:grid-cols-[auto_minmax(0,1fr)_auto] ${rule.enabled ? '' : 'opacity-70'}`}
          >
            <PowerSwitch
              on={rule.enabled}
              label={`Enable ${rule.name}`}
              disabled={busy}
              onChange={(enabled) => onToggle(rule, enabled)}
            />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <Link to={`/automations/${encodeURIComponent(rule.id)}`} className="text-sm font-semibold text-ink hover:text-accent">
                  {rule.name}
                </Link>
                {!rule.enabled && (
                  <span className="inline-flex h-6 items-center rounded-full bg-surface-2 px-2.5 text-caption font-[650] text-muted">
                    DISABLED
                  </span>
                )}
              </div>
              <RuleSummary rule={rule} devices={devices} />
            </div>
            <div className="col-start-2 sm:col-start-auto">
              <LastRun run={latestRuns.get(rule.id)} cooldownSeconds={rule.cooldownSeconds} now={now} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
