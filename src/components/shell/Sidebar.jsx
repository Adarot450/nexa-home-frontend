import { NavLink } from 'react-router'
import LogoMark from '../brand/LogoMark.jsx'
import Avatar from '../ui/Avatar.jsx'
import Icon from '../ui/Icon.jsx'
import RoleBadge from '../ui/RoleBadge.jsx'

// Left navigation of the app shell (design: Sidebar component).
// ≥1100px: full 248px sidebar with labels. 640–1100px: 76px icon rail.
// <640px: a horizontal, scrollable strip above the content.
// Guests don't see Energy / Household, and Scenes / Automations show as locked.

const MAIN_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/devices', label: 'Devices', icon: 'devices' },
  { to: '/rooms', label: 'Rooms', icon: 'rooms' },
  { to: '/scenes', label: 'Scenes', icon: 'scenes', guest: 'locked' },
  { to: '/automations', label: 'Automations', icon: 'automations', guest: 'locked' },
  { to: '/alerts', label: 'Alerts', icon: 'alert' },
  { to: '/energy', label: 'Energy', icon: 'zap', guest: 'hidden' },
  { to: '/household', label: 'Household', icon: 'users', guest: 'hidden' },
]

const PERSONAL_ITEMS = [
  { to: '/history', label: 'Command history', icon: 'history' },
  { to: '/subscriptions', label: 'My subscriptions', icon: 'eye' },
]

const ITEM_BASE =
  'relative flex h-10 w-12 flex-none items-center justify-center gap-3 rounded-input text-sm wide:w-auto wide:justify-start wide:px-2.5'

function navItemClass({ isActive }) {
  return `${ITEM_BASE} ${
    isActive
      ? 'bg-accent-soft font-semibold text-accent'
      : 'font-medium text-ink-2 hover:bg-surface-2 hover:text-ink'
  }`
}

function SidebarLink({ item }) {
  return (
    <NavLink to={item.to} end={item.end} className={navItemClass} title={item.label}>
      <Icon name={item.icon} />
      <span className="hidden wide:inline">{item.label}</span>
    </NavLink>
  )
}

function LockedItem({ item }) {
  const reason = `Guests can’t use ${item.label.toLowerCase()}`
  return (
    <span
      className={`${ITEM_BASE} cursor-not-allowed font-medium text-faint`}
      aria-disabled="true"
      title={reason}
    >
      <Icon name={item.icon} />
      <span className="hidden wide:inline">{item.label}</span>
      <span className="sr-only">({reason})</span>
      <Icon name="lock" size={14} className="ml-auto hidden wide:block" />
    </span>
  )
}

export default function Sidebar({ user, role }) {
  // `role` is undefined when the user has no household yet: then nothing is hidden or locked.
  const isGuest = role === 'GUEST'
  const mainItems = MAIN_ITEMS.filter((item) => !(isGuest && item.guest === 'hidden'))

  return (
    <nav
      aria-label="Main navigation"
      className="flex gap-1 overflow-x-auto border-b border-border bg-surface px-3.5 py-3 sm:sticky sm:top-0 sm:h-screen sm:flex-col sm:items-center sm:overflow-x-visible sm:overflow-y-auto sm:border-r sm:border-b-0 sm:px-2.5 sm:py-4.5 wide:items-stretch wide:px-3.5"
    >
      <div className="flex flex-none items-center gap-2.5 px-2 pt-1 text-base font-bold tracking-[-0.02em] sm:pb-4.5">
        <LogoMark className="bg-ink text-bg" />
        <span className="hidden wide:inline">Nexa Home</span>
      </div>

      {mainItems.map((item) =>
        isGuest && item.guest === 'locked' ? (
          <LockedItem key={item.to} item={item} />
        ) : (
          <SidebarLink key={item.to} item={item} />
        ),
      )}

      <div className="hidden px-2.5 pt-3.5 pb-1.5 text-[11px] font-semibold tracking-[0.08em] text-muted uppercase wide:block">
        You
      </div>
      {PERSONAL_ITEMS.map((item) => (
        <SidebarLink key={item.to} item={item} />
      ))}

      <div className="mt-auto hidden items-center gap-2.5 border-t border-border px-2 pt-3.5 sm:flex">
        <Avatar name={user.name} role={role} />
        <div className="hidden min-w-0 flex-col gap-0.75 wide:flex">
          <span className="truncate text-control font-semibold">{user.name}</span>
          {role && <RoleBadge role={role} className="self-start" />}
        </div>
      </div>
    </nav>
  )
}
