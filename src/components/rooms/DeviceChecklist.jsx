import Icon from '../ui/Icon.jsx'

// The device check chips of the group forms (design: Rooms & groups › New group › Devices).
// `selected` is the picked ids; `onToggle(id)` flips one. `error` shows under the chips.

export default function DeviceChecklist({ id, devices, selected, onToggle, error, emptyText }) {
  const errorId = `${id}-error`
  return (
    <fieldset className="flex flex-col gap-1.5" aria-describedby={error ? errorId : undefined}>
      <legend className="mb-1.5 text-small font-semibold text-ink-2">Devices</legend>
      {devices.length === 0 ? (
        <p className="text-small text-muted">{emptyText}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {devices.map((device) => {
            const checked = selected.includes(device.id)
            return (
              <label
                key={device.id}
                className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-input border px-3 text-small font-medium has-focus-visible:outline-2 has-focus-visible:outline-accent ${
                  checked ? 'border-accent bg-accent-soft' : 'border-border-strong bg-surface hover:bg-surface-2'
                }`}
              >
                <input type="checkbox" className="sr-only" checked={checked} onChange={() => onToggle(device.id)} />
                <span
                  className={`grid size-4.5 place-items-center rounded-[5px] border ${
                    checked ? 'border-accent bg-accent text-accent-ink' : 'border-border-strong bg-surface'
                  }`}
                  aria-hidden="true"
                >
                  {checked && <Icon name="check" size={12} />}
                </span>
                {device.name}
              </label>
            )
          })}
        </div>
      )}
      {error && (
        <p id={errorId} className="text-xs font-medium text-fault">
          {error}
        </p>
      )}
    </fieldset>
  )
}
