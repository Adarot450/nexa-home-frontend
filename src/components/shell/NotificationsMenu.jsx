import { useCallback, useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useDismiss } from '../../hooks/useDismiss.js'
import { formatAlertTime } from '../../lib/alerts.js'
import Icon from '../ui/Icon.jsx'
import RoleBadge from '../ui/RoleBadge.jsx'
import { buttonClass } from '../ui/styles.js'

// Top bar bell + notifications popover (design: Alerts center + notifications › Notifications).
// Lists the user's notifications from every household, newest first, with the household's
// name, and the user's role there when it isn't their current household. `notifications` is
// null until loaded. Opening it calls `onOpen` (refetch). Each row links to the Alerts center and
// calls `onView(notification)` (like the dashboard's "View alert": marks it read, and switches to
// its household); "Mark all as read" calls `onMarkRead(ids)`.

const ICON_BUTTON =
  'relative grid size-10 cursor-pointer place-items-center rounded-input text-ink-2 hover:bg-surface-2'

const MAX_SHOWN = 20

function NotificationItem({ notification, household, isCurrent, now, onView }) {
  const unread = !notification.read
  return (
    <li className="border-t border-border first:border-t-0">
      <Link
        to="/alerts"
        onClick={() => onView(notification)}
        className="flex items-start gap-3 px-4.5 py-3.5 text-ink hover:bg-surface-2 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
      >
        {unread ? (
          <span className="mt-1.5 size-2 flex-none rounded-full bg-accent" aria-label="Unread" role="img" />
        ) : (
          <span className="w-2 flex-none" aria-hidden="true" />
        )}
        <div className="min-w-0 flex-auto">
          <div className="flex flex-wrap items-center gap-1.5 text-caption text-muted">
            {household?.name ?? 'A former household'}
            {household && !isCurrent && <RoleBadge role={household.myRole} />}
            <span aria-hidden="true">·</span>
            {formatAlertTime(notification.createdAt, now)}
          </div>
          <div className={`text-small ${unread ? 'font-semibold' : 'text-muted'}`}>{notification.message}</div>
        </div>
      </Link>
    </li>
  )
}

export default function NotificationsMenu({
  notifications,
  error,
  households,
  currentId,
  busy,
  onOpen,
  onView,
  onMarkRead,
}) {
  const [open, setOpen] = useState(false)
  // Times are relative to when the popover was opened.
  const [now, setNow] = useState(() => new Date())
  const rootRef = useRef(null)
  const menuId = useId()
  const close = useCallback(() => setOpen(false), [])
  useDismiss(rootRef, open, close)

  const list = notifications ?? []
  const unreadIds = list.filter((n) => !n.read).map((n) => n.id)
  const byId = new Map(households.map((h) => [h.id, h]))

  function toggle() {
    if (!open) {
      setNow(new Date())
      onOpen()
    }
    setOpen(!open)
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        className={ICON_BUTTON}
        aria-label={unreadIds.length ? `Notifications, ${unreadIds.length} unread` : 'Notifications'}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={toggle}
      >
        <Icon name="bell" />
        {unreadIds.length > 0 && (
          <span
            className="absolute top-1 right-0.75 grid h-4.5 min-w-4.5 place-items-center rounded-full border-2 border-surface bg-critical px-1 text-[10.5px] font-bold text-on-critical"
            aria-hidden="true"
          >
            {unreadIds.length > 99 ? '99+' : unreadIds.length}
          </span>
        )}
      </button>

      {open && (
        <div
          id={menuId}
          role="dialog"
          aria-label="Notifications"
          className="absolute top-full right-0 z-20 mt-2 flex w-100 max-w-[calc(100vw-2rem)] flex-col rounded-2xl border border-border bg-surface shadow-e3"
        >
          <div className="flex items-center justify-between gap-3 px-4.5 pt-4 pb-2.5">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {unreadIds.length > 0 && (
              <button
                type="button"
                className={buttonClass({ variant: 'ghost', size: 'sm' })}
                disabled={busy}
                onClick={() => onMarkRead(unreadIds)}
              >
                Mark all as read
              </button>
            )}
          </div>
          <div className="h-px bg-border" />

          {error && <p className="px-4.5 pt-3 text-small text-fault">Couldn’t load notifications: {error.message}</p>}
          {notifications && list.length === 0 && (
            <p className="px-4.5 py-6 text-center text-small text-muted">No notifications yet.</p>
          )}
          {list.length > 0 && (
            <ul className="max-h-105 overflow-y-auto">
              {list.slice(0, MAX_SHOWN).map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  household={byId.get(notification.homeId)}
                  isCurrent={notification.homeId === currentId}
                  now={now}
                  onView={(n) => {
                    close()
                    onView(n)
                  }}
                />
              ))}
            </ul>
          )}

          <div className="h-px bg-border" />
          <Link
            to="/alerts"
            onClick={close}
            className="flex justify-center rounded-b-2xl p-3 text-[13px] font-semibold text-accent hover:bg-surface-2"
          >
            Open the Alerts center
          </Link>
        </div>
      )}
    </div>
  )
}
