import { useState } from 'react'
import { Outlet, useNavigate, useRouteLoaderData } from 'react-router'
import Sidebar from '../components/shell/Sidebar.jsx'
import Topbar from '../components/shell/Topbar.jsx'
import { useHomeFeed, useLiveEvents } from '../hooks/useHomeFeed.js'
import { useNotifications } from '../hooks/useNotifications.js'
import { clearSession } from '../lib/auth.js'
import { pickCurrentHousehold, saveCurrentHouseholdId } from '../lib/household.js'
import { getTheme, saveTheme } from '../lib/theme.js'

// Signed-in app shell: sidebar on the left, top bar above the page content.
// { user, households } comes from the root loader (GET /auth/me). Pages get the current
// household with useOutletContext().household (undefined until the user has one), and its
// live events with useOutletContext().feed (listen with useLiveEvents). After the user
// acknowledges or resolves an alert, pages call useOutletContext().markAlertRead(alertId) so
// its notifications stop showing as unread. useOutletContext().selectHousehold(id) makes another
// household current (Your households).
export default function RootLayout() {
  const { user, households } = useRouteLoaderData('root')
  const navigate = useNavigate()
  const [theme, setTheme] = useState(getTheme)

  // The household picked in the top bar (saved), else the first one. Re-derived from the
  // fresh /me list on every render, so a household the user has left drops out by itself.
  const [selectedId, setSelectedId] = useState(null)
  const household =
    households.find((h) => h.id === selectedId) ?? pickCurrentHousehold(households)
  const { feed, status: liveStatus } = useHomeFeed(household?.id)
  const notifications = useNotifications()

  // Critical alerts notify; a pushed alert (raised or escalated) may have brought a new one.
  // Only the current household is live: others' notifications show when the bell is opened.
  const reloadNotifications = notifications.reload
  useLiveEvents(feed, (event) => {
    if (event.type === 'alert' || event.type === 'reconnected') reloadNotifications()
  })

  function selectHousehold(id) {
    saveCurrentHouseholdId(id)
    setSelectedId(id)
  }

  function toggleTheme() {
    const next = theme === 'dark' ? 'light' : 'dark'
    saveTheme(next)
    setTheme(next)
  }

  function signOut() {
    clearSession()
    navigate('/login', { replace: true })
  }

  return (
    <div className="grid min-h-screen grid-cols-1 bg-bg sm:grid-cols-[76px_minmax(0,1fr)] wide:grid-cols-[248px_minmax(0,1fr)]">
      <a
        href="#main-content"
        className="sr-only z-30 rounded-input bg-surface px-4 py-2 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:shadow-e2"
      >
        Skip to content
      </a>

      <Sidebar user={user} role={household?.myRole} />

      <div className="flex min-w-0 flex-col">
        <Topbar
          user={user}
          households={households}
          household={household}
          onSelectHousehold={selectHousehold}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSignOut={signOut}
          liveStatus={household ? liveStatus : null}
          notifications={notifications}
        />
        <main
          id="main-content"
          className="flex w-full max-w-340 flex-col gap-6 p-6 wide:px-8 wide:pt-7 wide:pb-12"
        >
          <Outlet
            context={{ household, feed, liveStatus, markAlertRead: notifications.markAlertRead, selectHousehold }}
          />
        </main>
      </div>
    </div>
  )
}
