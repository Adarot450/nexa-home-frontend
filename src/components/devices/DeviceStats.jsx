import { CARD, OVERLINE } from '../ui/styles.js'

// Device detail's stat tiles (design: Device detail › KPI row). `stats` from deviceStats().
export default function DeviceStats({ stats }) {
  if (stats.length === 0) return null
  return (
    <div className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(180px,1fr))]">
      {stats.map(({ label, value, unit, note }) => (
        <div key={label} className={`${CARD} flex flex-col gap-2 p-5`}>
          <span className={OVERLINE}>{label}</span>
          <div className="font-num text-[30px] leading-none font-semibold tracking-[-0.01em] tabular-nums">
            {value}
            {unit && <small className="ml-1 text-sm font-medium text-muted">{unit}</small>}
          </div>
          {note && <span className="text-small text-muted">{note}</span>}
        </div>
      ))}
    </div>
  )
}
