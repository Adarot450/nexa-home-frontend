import { Link } from 'react-router'
import { formatWatts } from '../../lib/dashboard.js'
import { CARD } from '../ui/styles.js'

// "Top 5 right now" (design: Energy): the devices drawing the most, from the live device tree.
// `top` = topConsumers(floors) from lib/energy.js; `live` shows the pulse while connected.

export default function TopConsumers({ top, live }) {
  const { totalWatts, consumers, shownWatts } = top
  const share = totalWatts > 0 ? Math.round((shownWatts / totalWatts) * 100) : 0

  return (
    <section className={`${CARD} min-w-0`} aria-labelledby="energy-top-h">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div className="flex items-center gap-2.5">
          <h2 id="energy-top-h" className="text-[15px] font-[650]">
            Top {consumers.length || 5} right now
          </h2>
          {live && (
            <span className="flex items-center gap-1.5 text-caption text-online">
              <span className="relative size-2 rounded-full bg-current" aria-hidden="true">
                <span className="absolute -inset-1 animate-live-ping rounded-full border-2 border-current" />
              </span>
              live
            </span>
          )}
        </div>
        <span className="font-num text-lg font-semibold tabular-nums">
          {formatWatts(totalWatts)}
          <small className="ml-0.5 text-[13px] font-medium text-muted">W</small>
        </span>
      </div>

      {consumers.length === 0 ? (
        <p className="px-5 py-6 text-small text-muted">Nothing is drawing power right now.</p>
      ) : (
        <div className="px-5 pt-1.5 pb-3">
          <ol className="m-0 list-none p-0">
            {consumers.map((device, i) => (
              <li key={device.id} className="flex items-center gap-3 border-b border-border py-3 last:border-b-0">
                <span className="w-3.5 flex-none font-num text-small text-muted">{i + 1}</span>
                <div className="flex min-w-0 flex-auto flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <Link to={`/devices/${device.id}`} className="truncate text-small font-semibold hover:text-accent">
                      {device.name}
                    </Link>
                    <span className="flex-none text-small font-semibold tabular-nums">
                      {formatWatts(device.powerWatts)} W
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-energy"
                      style={{ width: `${totalWatts > 0 ? Math.max(1, (device.powerWatts / totalWatts) * 100) : 0}%` }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <p className="pt-2.5 text-caption text-muted tabular-nums">
            Top {consumers.length} = {formatWatts(shownWatts)} W of {formatWatts(totalWatts)} W total ({share}%)
          </p>
        </div>
      )}
    </section>
  )
}
