import { RESULT_FILTERS, runDetails } from '../../lib/automations.js'
import { formatCommandTime } from '../../lib/history.js'
import Segmented from '../ui/Segmented.jsx'
import { CARD } from '../ui/styles.js'
import { ResultBadge } from './RuleBadges.jsx'

// Automations › Rule history: the loaded rule runs, newest first, filtered by rule ("Whole home"
// or one rule) and result ("Failed" = any action failed). `filter` = { ruleId, result }.

const CELL = 'px-4 py-3 align-middle'
const SELECT =
  'h-9 cursor-pointer rounded-input border border-border-strong bg-surface px-2.5 text-control text-ink focus:border-accent focus:ring-3 focus:ring-accent-soft focus:outline-none'

function Details({ details }) {
  const lines = runDetails(details)
  if (lines.length === 0) return <span className="text-muted">No actions recorded</span>
  return (
    <ul className="flex flex-col gap-0.5">
      {lines.map((line, i) => (
        <li key={i} className={line.failed ? 'font-semibold text-fault' : undefined}>
          {line.failed && 'Failed: '}
          {line.text}
        </li>
      ))}
    </ul>
  )
}

export default function RuleHistory({ runs, rules, filter, now, onFilter }) {
  return (
    <section className={CARD} aria-labelledby="rule-history-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 id="rule-history-title" className="text-base font-semibold">
          Rule history
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filter.ruleId}
            onChange={(event) => onFilter({ ...filter, ruleId: event.target.value })}
            aria-label="Rule"
            className={SELECT}
          >
            <option value="ALL">Whole home</option>
            {rules.map((rule) => (
              <option key={rule.id} value={rule.id}>
                {rule.name}
              </option>
            ))}
          </select>
          <Segmented
            label="Result"
            options={RESULT_FILTERS}
            value={filter.result}
            onChange={(result) => onFilter({ ...filter, result })}
          />
        </div>
      </div>
      {runs.length === 0 ? (
        <p className="p-6 text-center text-muted">No rule runs match.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] border-collapse text-[13px]">
            <thead>
              <tr className="border-b border-border bg-surface-2 text-left text-caption font-semibold tracking-[0.05em] text-muted uppercase">
                <th scope="col" className={`${CELL} w-[14%]`}>Time</th>
                <th scope="col" className={`${CELL} w-[20%]`}>Rule</th>
                <th scope="col" className={`${CELL} w-[18%]`}>Cause</th>
                <th scope="col" className={`${CELL} w-[12%]`}>Result</th>
                <th scope="col" className={`${CELL} w-[36%]`}>Details</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((run) => (
                <tr key={`${run.ruleId}-${run.firedAt}`} className="border-b border-border last:border-b-0">
                  <td className={`${CELL} tabular-nums`}>
                    <time dateTime={run.firedAt}>{formatCommandTime(run.firedAt, now)}</time>
                  </td>
                  <th scope="row" className={`${CELL} text-left font-semibold`}>
                    {run.ruleName}
                  </th>
                  <td className={CELL}>
                    {run.cause && (
                      <code className="rounded-[5px] border border-border-strong px-1.5 font-mono text-[11px]">{run.cause}</code>
                    )}
                  </td>
                  <td className={CELL}>
                    <ResultBadge result={run.result} />
                  </td>
                  <td className={`${CELL} text-small`}>
                    <Details details={run.details} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
