import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import Icon from '../ui/Icon.jsx'
import AccountMenu from './AccountMenu.jsx'
import HouseholdMenu from './HouseholdMenu.jsx'

// Top bar of the app shell (design: Top bar component): household switcher,
// local date and time, theme toggle, notifications and the account menu.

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

export default function Topbar({
  user,
  households,
  household,
  onSelectHousehold,
  theme,
  onToggleTheme,
  onSignOut,
}) {
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <header className="flex h-16 items-center gap-3 border-b border-border bg-surface pr-4 pl-5 wide:pr-6 wide:pl-8">
      <HouseholdMenu households={households} current={household} onSelect={onSelectHousehold} />
      <div className="min-w-0 flex-auto" />
      <Clock />
      <button
        type="button"
        className={ICON_BUTTON}
        aria-label={`Switch to ${nextTheme} mode`}
        onClick={onToggleTheme}
      >
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
      </button>
      <Link to="/alerts" className={ICON_BUTTON} aria-label="Notifications">
        <Icon name="bell" />
      </Link>
      <AccountMenu user={user} role={household?.myRole} onSignOut={onSignOut} />
    </header>
  )
}
