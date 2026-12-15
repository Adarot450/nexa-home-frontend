import { KIND_FILTERS, STATUS_FILTERS } from '../../lib/devices.js'
import Icon from '../ui/Icon.jsx'

// Filter bar on the devices page: kind tabs and status tabs (segmented controls, with
// counts) and a name search. `filters` = { kind, status, query }.

const SEG = 'inline-flex flex-wrap gap-0.5 rounded-[11px] border border-border bg-surface-2 p-0.75'
const SEG_BUTTON =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 text-small font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-40'

function Segmented({ label, options, value, counts, onChange }) {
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

export default function DeviceFilters({ filters, onChange, kindCounts, statusCounts, total }) {
  const set = (key) => (value) => onChange({ ...filters, [key]: value })
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Segmented
        label="Filter by kind"
        options={KIND_FILTERS}
        value={filters.kind}
        counts={{ ...kindCounts, ALL: total }}
        onChange={set('kind')}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Filter by status"
          options={STATUS_FILTERS}
          value={filters.status}
          counts={{ FAULT: statusCounts.FAULT ?? 0, OFFLINE: statusCounts.OFFLINE ?? 0 }}
          onChange={set('status')}
        />
        <label className="flex h-9 w-55 items-center gap-2 rounded-lg border border-border-strong bg-surface px-3 text-[13px] focus-within:border-accent focus-within:ring-3 focus-within:ring-accent-soft">
          <Icon name="search" size={16} className="text-muted" />
          <input
            type="search"
            value={filters.query}
            onChange={(event) => set('query')(event.target.value)}
            placeholder="Search devices"
            aria-label="Search devices"
            className="w-full min-w-0 bg-transparent text-ink outline-none placeholder:text-faint"
          />
        </label>
      </div>
    </div>
  )
}
