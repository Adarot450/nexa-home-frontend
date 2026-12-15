// Class strings for the design's core surfaces and buttons, shared by <button>s and
// <Link>s so both look the same (design: Core components › Buttons, Cards).

export const CARD = 'rounded-card border border-border bg-surface shadow-e1'

export const OVERLINE = 'text-[11px] font-semibold tracking-[0.08em] text-muted uppercase'

const BUTTON_BASE =
  'inline-flex flex-none cursor-pointer items-center justify-center gap-2 border font-semibold whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-45'

const BUTTON_SIZE = {
  md: 'h-10 rounded-input px-4 text-control',
  sm: 'h-8 rounded-lg px-3 text-small',
}

const BUTTON_VARIANT = {
  default: 'border-border-strong bg-surface text-ink hover:bg-surface-2',
  primary: 'border-accent bg-accent text-accent-ink hover:bg-accent-hover',
  ghost: 'border-transparent bg-transparent text-ink hover:bg-surface-2',
  dark: 'border-ink bg-ink text-bg hover:bg-ink-2',
  // On the inverted Good Night card: the page background colour.
  inverse: 'border-bg bg-bg text-ink hover:bg-surface-2',
  // Destructive actions (Delete, Force fault) and their confirm button.
  danger: 'border-border-strong bg-surface text-fault hover:bg-fault-soft',
  dangerSolid: 'border-critical bg-critical text-on-critical hover:bg-critical/90',
  // On the critical banner.
  onCritical: 'border-on-critical/35 bg-on-critical/15 text-on-critical hover:bg-on-critical/25',
  onCriticalSolid: 'border-on-critical bg-on-critical text-critical hover:bg-on-critical/90',
}

export function buttonClass({ variant = 'default', size = 'md' } = {}) {
  return `${BUTTON_BASE} ${BUTTON_SIZE[size]} ${BUTTON_VARIANT[variant]}`
}

// Small text link in card headers ("All scenes", "Alerts center").
export const TEXT_LINK = 'text-small font-semibold text-accent hover:text-accent-hover'
