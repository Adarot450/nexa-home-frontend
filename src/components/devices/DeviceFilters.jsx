import { KIND_FILTERS, STATUS_FILTERS } from '../../lib/devices.js'
import Icon from '../ui/Icon.jsx'
import Segmented from '../ui/Segmented.jsx'

// Filter bar on the devices page: kind tabs and status tabs (segmented controls, with
// counts) and a name search. `filters` = { kind, status, query }.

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
