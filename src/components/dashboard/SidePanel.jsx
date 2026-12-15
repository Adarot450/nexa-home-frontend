import { Link } from 'react-router'
import Icon from '../ui/Icon.jsx'
import { CARD, TEXT_LINK, buttonClass } from '../ui/styles.js'
import AlertsCard from './AlertsCard.jsx'

// Right column of the owner/member dashboard: Good Night, quick scenes, open alerts.

const QUICK_SCENE_COUNT = 3

function GoodNightCard({ activeCount, onRun, busy }) {
  const text =
    activeCount === 0
      ? 'No lights or ACs are on right now.'
      : `Turns off the ${activeCount} ${activeCount === 1 ? 'light or AC' : 'lights and ACs'} that are on. Undo stays available.`
  return (
    <div className="flex items-center gap-3.5 rounded-card bg-ink px-5 py-4.5 text-bg">
      <Icon name="moon" size={24} />
      <div className="min-w-0 flex-auto">
        <div className="font-[650]">Good Night</div>
        <div className="text-small opacity-75">{text}</div>
      </div>
      <button
        type="button"
        className={buttonClass({ variant: 'inverse', size: 'sm' })}
        onClick={onRun}
        disabled={busy || activeCount === 0}
      >
        Run
      </button>
    </div>
  )
}

function QuickScenes({ scenes, onRun, busy }) {
  const shown = scenes.slice(0, QUICK_SCENE_COUNT)
  return (
    <section className={CARD} aria-labelledby="quick-scenes-title">
      <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 id="quick-scenes-title" className="text-sm font-semibold">
          Quick scenes
        </h2>
        <Link to="/scenes" className={TEXT_LINK}>
          All scenes
        </Link>
      </div>
      <ul className="px-5 py-1">
        {shown.length === 0 && (
          <li className="py-3 text-small text-muted">No scenes yet. Create one in Scenes.</li>
        )}
        {shown.map((scene) => (
          <li key={scene.id} className="flex items-center gap-3 border-b border-border py-3 last:border-b-0">
            <span className="grid size-8.5 flex-none place-items-center rounded-[11px] bg-surface-2 text-ink-2">
              <Icon name="scenes" size={16} />
            </span>
            <div className="min-w-0 flex-auto">
              <div className="truncate text-sm font-semibold">{scene.name}</div>
              <div className="text-caption text-muted">
                {scene.steps} {scene.steps === 1 ? 'step' : 'steps'}
              </div>
            </div>
            <button
              type="button"
              className={buttonClass({ size: 'sm' })}
              onClick={() => onRun(scene)}
              disabled={busy}
              aria-label={`Run ${scene.name}`}
            >
              <Icon name="play" size={14} />
              Run
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function SidePanel({ goodNightCount, scenes, openAlerts, onGoodNight, onRunScene, busy }) {
  return (
    <div className="flex flex-col gap-5">
      <GoodNightCard activeCount={goodNightCount} onRun={onGoodNight} busy={busy} />
      <QuickScenes scenes={scenes} onRun={onRunScene} busy={busy} />
      <AlertsCard alerts={openAlerts} />
    </div>
  )
}
