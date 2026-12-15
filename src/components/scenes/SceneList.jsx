import Icon from '../ui/Icon.jsx'
import { CARD, buttonClass } from '../ui/styles.js'

// Scenes › the list card: each saved scene (pick it to edit, or Run it), then the built-in
// Good Night, which turns off every light and AC and can't be edited.

const ROW = 'flex items-center gap-3 rounded-[10px] px-2 py-3'

function SceneIcon({ name, className }) {
  return (
    <span className={`grid size-9 flex-none place-items-center rounded-[11px] ${className}`}>
      <Icon name={name} size={16} />
    </span>
  )
}

function RunButton({ name, busy, onRun }) {
  return (
    <button
      type="button"
      className={buttonClass({ size: 'sm' })}
      onClick={onRun}
      disabled={busy}
      aria-label={`Run ${name}`}
    >
      <Icon name="play" size={14} />
      Run
    </button>
  )
}

export default function SceneList({ scenes, selectedId, busy, onSelect, onRun, onGoodNight }) {
  return (
    <section className={CARD} aria-label="Scene list">
      <ul className="flex flex-col px-2 py-1.5">
        {scenes.length === 0 && <li className="px-2 py-3 text-small text-muted">No scenes yet.</li>}
        {scenes.map((scene) => {
          const selected = scene.id === selectedId
          return (
            <li key={scene.id} className={`${ROW} ${selected ? 'bg-accent-soft' : ''}`}>
              <button
                type="button"
                onClick={() => onSelect(scene.id)}
                aria-current={selected ? 'true' : undefined}
                className="flex min-w-0 flex-auto cursor-pointer items-center gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <SceneIcon name="scenes" className={selected ? 'bg-surface text-accent' : 'bg-surface-2 text-ink-2'} />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{scene.name}</span>
                  <span className="block text-caption text-muted">
                    {scene.steps} {scene.steps === 1 ? 'step' : 'steps'}
                  </span>
                </span>
              </button>
              <RunButton name={scene.name} busy={busy} onRun={() => onRun(scene)} />
            </li>
          )
        })}
        <li className={`${ROW} border-t border-border`}>
          <SceneIcon name="moon" className="bg-ink text-bg" />
          <div className="min-w-0 flex-auto">
            <div className="truncate text-sm font-semibold">Good Night</div>
            <div className="text-caption text-muted">Built-in · turns off every light and AC</div>
          </div>
          <RunButton name="Good Night" busy={busy} onRun={onGoodNight} />
        </li>
      </ul>
    </section>
  )
}
