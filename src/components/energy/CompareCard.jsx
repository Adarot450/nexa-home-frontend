import { formatKwh, policyInfo } from '../../lib/energy.js'
import Icon from '../ui/Icon.jsx'
import { CARD } from '../ui/styles.js'

// "Compare policies · per day" (design: Energy): a bar per policy, then the figures as a table.
// `compare` comes from GET /energy/compare (highest first, savings against Comfort); `uncounted` =
// faulty or offline devices the estimates leave out.

const CELL = 'px-4 py-3 align-middle'
const SAVING = 'font-semibold text-online'

export default function CompareCard({ compare, active, uncounted }) {
  const max = Math.max(...compare.map((c) => c.dailyKwh), 0)

  return (
    <section className={`${CARD} min-w-0`} aria-labelledby="energy-compare-h">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border px-5 py-4">
        <h2 id="energy-compare-h" className="text-[15px] font-[650]">
          Compare policies · per day
        </h2>
        <span className="text-small text-muted">Estimated from the devices’ rated load</span>
      </div>

      {uncounted > 0 && (
        <p className="flex items-start gap-2 border-b border-border bg-warning-soft px-5 py-2.5 text-small text-warning">
          <Icon name="alert" size={16} className="mt-px flex-none" />
          {uncounted} faulty or offline {uncounted === 1 ? 'device isn’t' : 'devices aren’t'} counted in these
          estimates.
        </p>
      )}

      <div className="flex flex-col gap-3.5 px-5 py-4" aria-hidden="true">
        {compare.map((row) => (
          <div key={row.policy} className="flex items-center gap-3">
            <span className="w-17.5 flex-none text-small font-semibold">{policyInfo(row.policy).label}</span>
            <div className="h-5.5 flex-auto overflow-hidden rounded-md bg-surface-2">
              <div
                className={`h-full rounded-md ${row.policy === 'COMFORT' ? 'bg-ink-2' : 'bg-accent'}`}
                style={{ width: `${max > 0 ? (row.dailyKwh / max) * 100 : 0}%` }}
              />
            </div>
            <span className="w-17.5 flex-none text-right text-small font-semibold tabular-nums">
              {formatKwh(row.dailyKwh)} kWh
            </span>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] border-collapse text-[13px]">
          <thead>
            <tr className="border-y border-border text-caption font-semibold tracking-[0.04em] text-muted uppercase">
              <th scope="col" className={`${CELL} w-[24%] text-left`}>
                Policy
              </th>
              <th scope="col" className={`${CELL} text-right`}>
                kWh / day
              </th>
              <th scope="col" className={`${CELL} text-right`}>
                EGP / day
              </th>
              <th scope="col" className={`${CELL} text-right`}>
                Saves kWh
              </th>
              <th scope="col" className={`${CELL} text-right`}>
                Saves EGP
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {compare.map((row) => {
              const baseline = row.policy === 'COMFORT'
              return (
                <tr key={row.policy} className="border-b border-border last:border-b-0">
                  <th scope="row" className={`${CELL} text-left font-semibold`}>
                    <span className="inline-flex items-center gap-2">
                      {policyInfo(row.policy).label}
                      {row.policy === active && (
                        <span className="inline-flex h-5 items-center rounded-md bg-accent-soft px-1.5 text-[10px] font-[650] tracking-[0.05em] text-accent">
                          ACTIVE
                        </span>
                      )}
                    </span>
                  </th>
                  <td className={`${CELL} text-right`}>{formatKwh(row.dailyKwh)}</td>
                  <td className={`${CELL} text-right`}>{row.dailyCostEgp.toFixed(2)}</td>
                  <td className={`${CELL} text-right ${baseline ? 'text-muted' : SAVING}`}>
                    {baseline ? 'baseline' : `−${formatKwh(row.savedKwh)}`}
                  </td>
                  <td className={`${CELL} text-right ${baseline ? 'text-muted' : SAVING}`}>
                    {baseline ? 'baseline' : `−${row.savedEgp.toFixed(2)}`}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
