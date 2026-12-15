import { KIND_HINT, KIND_LABEL } from '../../lib/devices.js'
import Icon from '../ui/Icon.jsx'

// Steps 1 and 2 of the Add device modal: pick a vendor, then one of the kinds it makes
// (kinds it doesn't make are disabled, from GET /vendors).

const KIND_ICON = { LIGHT: 'bulb', CLIMATE: 'climate', POWER: 'plug', SENSOR: 'sensor' }
const VENDOR_ICON = { LUMAX: 'bulb', VOLTHOME: 'plug', THERMACORE: 'climate' }

const TILE =
  'flex cursor-pointer gap-2.5 rounded-xl border bg-surface text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45'
const TILE_ON = 'border-2 border-accent bg-accent-soft px-2.75 py-2.25 text-accent'
const TILE_OFF = 'border-border-strong px-3 py-2.5 text-ink'

function Legend({ children }) {
  return <legend className="mb-2 text-small font-semibold text-ink-2">{children}</legend>
}

function FieldError({ id, children }) {
  if (!children) return null
  return (
    <p id={id} className="mt-1.5 text-xs font-medium text-fault">
      {children}
    </p>
  )
}

export default function VendorKindPicker({ vendors, vendor, kind, errors, onVendor, onKind }) {
  const current = vendors.find((v) => v.vendor === vendor)

  return (
    <>
      <fieldset aria-describedby={errors.vendor ? 'add-vendor-error' : undefined}>
        <Legend>1 · Vendor</Legend>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {vendors.map((v) => {
            const on = v.vendor === vendor
            return (
              <button
                key={v.vendor}
                type="button"
                aria-pressed={on}
                onClick={() => onVendor(v)}
                className={`${TILE} items-center ${on ? TILE_ON : TILE_OFF}`}
              >
                <Icon name={VENDOR_ICON[v.vendor] ?? 'devices'} size={16} />
                {v.displayName}
              </button>
            )
          })}
        </div>
        <FieldError id="add-vendor-error">{errors.vendor}</FieldError>
      </fieldset>

      <fieldset aria-describedby={errors.kind ? 'add-kind-error' : undefined}>
        <Legend>
          2 · Kind{' '}
          {current && (
            <span className="font-medium text-muted">— kinds {current.displayName} doesn’t make are disabled</span>
          )}
        </Legend>
        <div className="grid grid-cols-2 gap-2 wide:grid-cols-4">
          {(current?.kinds ?? Object.keys(KIND_LABEL).map((k) => ({ kind: k, offered: false }))).map(
            ({ kind: k, offered }) => {
              const on = k === kind
              return (
                <button
                  key={k}
                  type="button"
                  aria-pressed={on}
                  disabled={!offered}
                  onClick={() => onKind(k)}
                  className={`${TILE} flex-col items-start gap-1 text-left ${on ? TILE_ON : TILE_OFF}`}
                >
                  <span className="flex items-center gap-2">
                    <Icon name={KIND_ICON[k]} size={16} />
                    {KIND_LABEL[k]}
                  </span>
                  <span className={`text-caption font-medium ${on ? '' : 'text-muted'}`}>
                    {!current ? 'Pick a vendor first' : offered ? KIND_HINT[k] : `Not made by ${current.displayName}`}
                  </span>
                </button>
              )
            },
          )}
        </div>
        <FieldError id="add-kind-error">{errors.kind}</FieldError>
      </fieldset>
    </>
  )
}
