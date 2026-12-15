import Icon from './Icon.jsx'

// Bottom-right toast for a failed action (design: Toast, e.g. "Access denied").
// Renders nothing without a message.
export default function Toast({ title, message, code, onDismiss }) {
  if (!message) return null
  return (
    <div className="fixed right-6 bottom-6 z-20 w-95 max-w-[calc(100vw-3rem)]" role="alert">
      <div className="flex items-start gap-3 rounded-[14px] border-[1.5px] border-fault bg-surface py-3.5 pr-3.5 pl-4 shadow-e3">
        <span className="grid size-9 flex-none place-items-center rounded-input bg-fault-soft text-fault">
          <Icon name="alert" />
        </span>
        <div className="min-w-0 flex-auto">
          <div className="font-[650]">{title}</div>
          <div className="mt-0.5 text-small">{message}</div>
          {code && (
            <code className="mt-1.5 inline-block rounded-[5px] border border-border-strong px-1.5 font-mono text-[11px] text-muted">
              {code}
            </code>
          )}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="grid size-8 flex-none cursor-pointer place-items-center rounded-input text-ink-2 hover:bg-surface-2"
        >
          <Icon name="x" size={16} />
        </button>
      </div>
    </div>
  )
}
