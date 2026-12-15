import { useState } from 'react'
import {
  axisDates,
  axisTicks,
  DAY_RANGES,
  daySummary,
  dayValue,
  formatKwh,
  formatLongDay,
  UNITS,
} from '../../lib/energy.js'
import Segmented from '../ui/Segmented.jsx'
import { CARD } from '../ui/styles.js'

// "Daily consumption" (design: Energy): a bar per day, oldest first, today's bar lighter because
// the day isn't over, and a dashed line at Comfort's estimated day. `days` are the range's days
// (GET /energy/daily), `estimate` the Comfort row of /energy/compare (or undefined).
// Hovering a day shows its figures; the same figures are in a table for screen readers.

const CHART_H = 'h-45'

const format = (value, unit) => (unit === 'egp' ? value.toFixed(2) : formatKwh(value))

export default function DailyChart({ days, estimate, unit, onUnitChange, range, onRangeChange }) {
  const [hovered, setHovered] = useState(null)
  const values = days.map((d) => dayValue(d, unit))
  const estimateValue = estimate ? (unit === 'egp' ? estimate.dailyCostEgp : estimate.dailyKwh) : null
  const ticks = axisTicks(Math.max(...values, estimateValue ?? 0))
  const top = ticks[0]
  const summary = daySummary(days)
  const empty = values.every((v) => v === 0)
  const unitLabel = unit === 'egp' ? 'EGP' : 'kWh'
  const hoveredDay = hovered === null ? null : days[hovered]

  return (
    <section className={CARD} aria-labelledby="energy-daily-h">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex flex-col gap-1">
          <h2 id="energy-daily-h" className="text-[15px] font-[650]">
            Daily consumption
          </h2>
          <p className="text-small text-muted tabular-nums">
            Last {days.length} days · {formatKwh(summary.kwh)} kWh · EGP {summary.costEgp.toFixed(2)}
            {summary.avgKwh !== null && ` · avg ${formatKwh(summary.avgKwh)} kWh/day`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Segmented label="Unit" options={UNITS} value={unit} onChange={onUnitChange} />
          <Segmented label="Range" options={DAY_RANGES} value={range} onChange={onRangeChange} />
        </div>
      </div>

      <div className="px-5 py-4">
        <div className="grid grid-cols-[40px_minmax(0,1fr)] gap-2" aria-hidden="true">
          <div className={`${CHART_H} flex flex-col justify-between text-right text-caption text-muted tabular-nums`}>
            {ticks.map((tick) => (
              <span key={tick} className="-my-1.5 leading-3">
                {tick}
              </span>
            ))}
          </div>
          <div className={`${CHART_H} relative`} onMouseLeave={() => setHovered(null)}>
            {ticks.map((tick) => (
              <div
                key={tick}
                className="absolute inset-x-0 border-t border-border"
                style={{ bottom: `${(tick / top) * 100}%` }}
              />
            ))}
            <div className="absolute inset-0 flex items-end gap-0.5">
              {values.map((value, i) => {
                const today = i === values.length - 1
                return (
                  <div
                    key={days[i].date}
                    className="flex h-full min-w-0 flex-1 items-end"
                    onMouseEnter={() => setHovered(i)}
                  >
                    <div
                      className={`w-full rounded-t-[3px] ${today ? 'bg-accent-soft' : 'bg-accent'} ${hovered === i ? 'opacity-80' : ''}`}
                      style={{ height: `${(value / top) * 100}%` }}
                    />
                  </div>
                )
              })}
            </div>
            {estimateValue !== null && estimateValue > 0 && (
              <div
                className="pointer-events-none absolute inset-x-0 border-t border-dashed border-ink-2"
                style={{ bottom: `${(estimateValue / top) * 100}%` }}
              />
            )}
            {empty && (
              <p className="absolute inset-0 grid place-items-center text-small text-muted">
                No consumption recorded yet. Totals are added up once a minute.
              </p>
            )}
            {hoveredDay && (
              <div
                className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-caption whitespace-nowrap shadow-e2"
                style={{
                  left: `${Math.min(90, Math.max(10, ((hovered + 0.5) / days.length) * 100))}%`,
                }}
              >
                <div className="font-semibold">
                  {hovered === days.length - 1 ? 'Today so far' : formatLongDay(hoveredDay.date)}
                </div>
                <div className="tabular-nums">
                  {formatKwh(hoveredDay.kwh)} kWh · EGP {hoveredDay.costEgp.toFixed(2)}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="mt-2 ml-12 flex justify-between text-caption text-muted tabular-nums" aria-hidden="true">
          {axisDates(days).map((label, i) => (
            <span key={`${label}-${i}`}>{label}</span>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap gap-4.5 text-caption" aria-hidden="true">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-accent" />
            Full day
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-[3px] bg-accent-soft" />
            Today so far
          </span>
          {estimateValue !== null && (
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 border-t border-dashed border-ink-2" />
              Comfort estimate {format(estimateValue, unit)} {unitLabel}
            </span>
          )}
        </div>

        {/* In a div: a table ignores sr-only's 1px height and would stretch the page. */}
        <div className="sr-only">
          <table>
            <caption>Daily consumption, last {days.length} days</caption>
            <thead>
              <tr>
                <th scope="col">Day</th>
                <th scope="col">kWh</th>
                <th scope="col">EGP</th>
              </tr>
            </thead>
            <tbody>
              {days.map((day, i) => (
                <tr key={day.date}>
                  <th scope="row">{i === days.length - 1 ? 'Today so far' : formatLongDay(day.date)}</th>
                  <td>{formatKwh(day.kwh)}</td>
                  <td>{day.costEgp.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
