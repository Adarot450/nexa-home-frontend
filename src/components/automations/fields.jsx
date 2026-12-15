// Small form controls for the rule editor's rows (design: Rule builder blocks, Forms).

const CONTROL =
  'h-9 min-w-0 rounded-lg border bg-surface px-2.5 text-[13px] text-ink focus:border-accent focus:ring-3 focus:ring-accent-soft focus:outline-none'
const ok = 'border-border-strong'
const bad = 'border-fault'

function selectClass(invalid, width = '') {
  return `${CONTROL} cursor-pointer ${invalid ? bad : ok} ${width}`
}

// Text input with an optional unit after it ("°C", "s", "W").
export function NumberInput({ value, label, unit, invalid, width = 'w-24', onChange, ...props }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <input
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        aria-invalid={invalid}
        className={`${CONTROL} tabular-nums ${invalid ? bad : ok} ${width}`}
        {...props}
      />
      {unit && <span className="text-small text-muted">{unit}</span>}
    </span>
  )
}

export function TimeInput({ value, label, invalid, onChange }) {
  return (
    <input
      type="time"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      aria-invalid={invalid}
      className={`${CONTROL} w-28 tabular-nums ${invalid ? bad : ok}`}
    />
  )
}

// Devices grouped by room. A picked device that no longer exists shows as "Removed device".
export function DeviceSelect({ value, groups, known, label, invalid, placeholder = 'Pick a device', onChange }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      aria-invalid={invalid}
      className={selectClass(invalid, 'w-56')}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {value && !known && <option value={value}>Removed device</option>}
      {groups.map((group) => (
        <optgroup key={group.label} label={group.label}>
          {group.devices.map((device) => (
            <option key={device.id} value={device.id}>
              {device.name}
            </option>
          ))}
        </optgroup>
      ))}
    </select>
  )
}

export function OptionSelect({ value, options, label, invalid, width = 'w-36', onChange }) {
  return (
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label={label}
      aria-invalid={invalid}
      className={selectClass(invalid, width)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  )
}

export function FieldError({ children }) {
  if (!children) return null
  return <p className="text-xs font-medium text-fault">{children}</p>
}
