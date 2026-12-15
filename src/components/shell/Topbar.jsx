import { useEffect, useState } from 'react'
import Icon from '../ui/Icon.jsx'
import AccountMenu from './AccountMenu.jsx'
import HouseholdMenu from './HouseholdMenu.jsx'
import NotificationsMenu from './NotificationsMenu.jsx'

// Top bar of the app shell (design: Top bar component): household switcher,
// local date and time, theme toggle, notifications (`notifications` = useNotifications' result)
// and the account menu.

const ICON_BUTTON =
  'relative grid size-10 cursor-pointer place-items-center rounded-input text-ink-2 hover:bg-surface-2'

const clockFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

// "Tue 15 Dec · 21:42", refreshed every 15 s so the minute never lags for long.
function Clock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 15_000)
    return () => clearInterval(timer)
  }, [])

  const parts = Object.fromEntries(clockFormat.formatToParts(now).map((p) => [p.type, p.value]))
  return (
    <time
      dateTime={now.toISOString()}
      className="mx-1.5 hidden text-small text-muted tabular-nums wide:inline"
    >
      {`${parts.weekday} ${parts.day} ${parts.month} · ${parts.hour}:${parts.minute}`}
    </time>
  )
}

// Live connection pill (design: Top bar › connection state). Nothing while first connecting.
function ConnectionPill({ status }) {
  if (status === 'live') {
    return (
      <span
        role="status"
        className="hidden h-7.5 items-center gap-2 rounded-full bg-online-soft px-3 text-small font-semibold text-online sm:inline-flex"
      >
        <span className="relative size-2 rounded-full bg-current" aria-hidden="true">
          <span className="absolute -inset-1 animate-live-ping rounded-full border-2 border-current" />
        </span>
        Live · synced
      </span>
    )
  }
  if (status === 'reconnecting') {
    return (
      <span
        role="status"
        className="hidden h-7.5 items-center gap-2 rounded-full bg-warning-soft px-3 text-small font-semibold text-warning sm:inline-flex"
      >
        <Icon name="refresh" size={14} />
        Reconnecting…
      </span>
    )
  }
  return null
}

export default function Topbar({
  user,
  households,
  household,
  onSelectHousehold,
  theme,
  onToggleTheme,
  onSignOut,
  liveStatus,
  notifications,
}) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  // A notification row opens the Alerts center: show its household there, and mark it read
  // (with any other notification about the same alert), as the dashboard's "View alert" does.
  function viewNotification(notification) {
    const known = households.some((h) => h.id === notification.homeId)
    if (known && notification.homeId !== household?.id) onSelectHousehold(notification.homeId)
    if (notification.alertId) notifications.markAlertRead(notification.alertId)
    else notifications.markRead([notification.id])
  }

  return (
    <header className="flex h-16 items-center gap-3 border-b border-border bg-surface pr-4 pl-5 wide:pr-6 wide:pl-8">
      <HouseholdMenu households={households} current={household} onSelect={onSelectHousehold} />
      <div className="min-w-0 flex-auto" />
      <ConnectionPill status={liveStatus} />
      <Clock />
      <button
        type="button"
        className={ICON_BUTTON}
        aria-label={`Switch to ${nextTheme} mode`}
        onClick={onToggleTheme}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
      </button>
      <NotificationsMenu
        notifications={notifications.notifications}
        error={notifications.error}
        households={households}
        currentId={household?.id}
        busy={notifications.busy}
        onOpen={notifications.reload}
        onView={viewNotification}
        onMarkRead={notifications.markRead}
      />
      <AccountMenu user={user} role={household?.myRole} onSignOut={onSignOut} />
    </header>
  )
}
