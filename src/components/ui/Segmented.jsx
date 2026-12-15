import Icon from './Icon.jsx'

// Segmented control (design: Core components › Segmented): one pressed button per group.
// `options` = [{ value, label, icon? }]; `counts` (optional) maps a value to a number shown after it.

const SEG = 'inline-flex flex-wrap gap-0.5 rounded-[11px] border border-border bg-surface-2 p-0.75'
const SEG_BUTTON =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-small font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40'

export default function Segmented({ label, options, value, counts = {}, onChange }) {
  return (
    <div className={SEG} role="group" aria-label={label}>
      {options.map((option) => {
        const active = option.value === value
        const count = counts[option.value]
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`${SEG_BUTTON} ${active ? 'bg-surface text-ink shadow-e1' : 'text-muted hover:text-ink'}`}
          >
            {option.icon && <Icon name={option.icon} size={14} />}
            {option.label}
            {count !== undefined && <span className="tabular-nums">{count}</span>}
          </button>
        )
      })}
    </div>
  )
}
