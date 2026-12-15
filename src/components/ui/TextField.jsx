// Labelled text input from the design's Core components.

const inputBase =
  'h-10.5 w-full rounded-input border bg-surface px-3 text-sm text-ink placeholder:text-faint focus:ring-3 focus:outline-none disabled:opacity-60'
const inputOk = 'border-border-strong focus:border-accent focus:ring-accent-soft'
const inputErr = 'border-fault ring-3 ring-fault-soft focus:border-fault focus:ring-fault-soft'

// Labelled input with an error under it. `children` renders between the input and
// the error (e.g. a password strength meter); `describedBy` links extra help text.
// `trailing` sits inside the input's right edge (e.g. PasswordField's show/hide button).
export default function TextField({
  id,
  label,
  error,
  describedBy,
  trailing,
  children,
  ...inputProps
}) {
  const errorId = `${id}-error`
  const ariaDescribedBy = [error ? errorId : null, describedBy].filter(Boolean).join(' ')

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-small font-semibold text-ink-2">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={ariaDescribedBy || undefined}
          className={`${inputBase} ${error ? inputErr : inputOk} ${trailing ? 'pr-11' : ''}`}
          {...inputProps}
        />
        {trailing && (
          <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>
        )}
      </div>
      {children}
      {error && (
        <p id={errorId} className="text-xs font-medium text-fault">
          {error}
        </p>
      )}
    </div>
  )
}
