import { NavLink } from 'react-router'
import LogoMark from '../brand/LogoMark.jsx'
import Avatar from '../ui/Avatar.jsx'
import Icon from '../ui/Icon.jsx'
import RoleBadge from '../ui/RoleBadge.jsx'

// Left navigation of the app shell (design: Sidebar component).
// ≥1100px: full 248px sidebar with labels. 640–1100px: 76px icon rail.
// <640px: a horizontal, scrollable strip above the content.
// Guests don't see the pages they can't use: Scenes, Automations, Energy, Household and
// Command history (the backend refuses guests on all of them).

const MAIN_ITEMS = [
  { to: '/', label: 'Dashboard', icon: 'dashboard', end: true },
  { to: '/devices', label: 'Devices', icon: 'devices' },
  { to: '/rooms', label: 'Rooms', icon: 'rooms' },
  { to: '/scenes', label: 'Scenes', icon: 'scenes', guestHidden: true },
  { to: '/automations', label: 'Automations', icon: 'automations', guestHidden: true },
  { to: '/alerts', label: 'Alerts', icon: 'alert' },
  { to: '/energy', label: 'Energy', icon: 'zap', guestHidden: true },
  { to: '/household', label: 'Household', icon: 'users', guestHidden: true },
]

const PERSONAL_ITEMS = [
  { to: '/history', label: 'Command history', icon: 'history', guestHidden: true },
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

export default function Sidebar({ user, role }) {
  // `role` is undefined when the user has no household yet: then nothing is hidden.
  const isGuest = role === 'GUEST'
  const visible = (item) => !(isGuest && item.guestHidden)

  return (
    <nav
      aria-label="Main navigation"
      className="flex gap-1 overflow-x-auto border-b border-border bg-surface px-3.5 py-3 sm:sticky sm:top-0 sm:h-screen sm:flex-col sm:items-center sm:overflow-x-visible sm:overflow-y-auto sm:border-r sm:border-b-0 sm:px-2.5 sm:py-4.5 wide:items-stretch wide:px-3.5"
    >
      <div className="flex flex-none items-center gap-2.5 px-2 pt-1 text-base font-bold tracking-[-0.02em] sm:pb-4.5">
        <LogoMark className="bg-ink text-bg" />
        <span className="hidden wide:inline">Nexa Home</span>
      </div>

      {MAIN_ITEMS.filter(visible).map((item) => (
        <SidebarLink key={item.to} item={item} />
      ))}

      <div className="hidden px-2.5 pt-3.5 pb-1.5 text-[11px] font-semibold tracking-[0.08em] text-muted uppercase wide:block">
        You
      </div>
      {PERSONAL_ITEMS.filter(visible).map((item) => (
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
