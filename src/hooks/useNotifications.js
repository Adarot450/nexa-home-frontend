import { useCallback, useEffect, useState } from 'react'
import { getToken } from '../lib/auth.js'
import { fetchNotifications, markNotificationRead } from '../lib/home.js'

// The signed-in user's notifications, across every household (owned by RootLayout for the top
// bar's bell). `reload()` refetches in the background, keeping the list on screen.
// `markRead(ids)` marks each as read (the backend has no "mark all"), then refetches.
// `markAlertRead(alertId)` marks the user's unread notifications about one alert as read, for
// after they acknowledge or resolve it (the backend keeps alerts and notifications separate).
// It fetches a fresh list first, since the alert may be newer than the one on screen.
// Returns { notifications, error, reload, markRead, markAlertRead, busy }; notifications is null
// until loaded.
export function useNotifications() {
  const [result, setResult] = useState({ notifications: null, error: null })
  const [version, setVersion] = useState(0)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetchNotifications(getToken(), { signal: controller.signal }).then(
      (notifications) => setResult({ notifications, error: null }),
      (error) => {
        if (error.name !== 'AbortError') setResult((prev) => ({ ...prev, error }))
      },
    )
    return () => controller.abort()
  }, [version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  const markRead = useCallback(
    async (ids) => {
      setBusy(true)
      try {
        const token = getToken()
        await Promise.all(ids.map((id) => markNotificationRead(token, id)))
      } catch (error) {
        setResult((prev) => ({ ...prev, error }))
      } finally {
        setBusy(false)
        reload()
      }
    },
    [reload],
  )

  const markAlertRead = useCallback(
    async (alertId) => {
      try {
        const token = getToken()
        const unread = (await fetchNotifications(token)).filter((n) => n.alertId === alertId && !n.read)
        await Promise.all(unread.map((n) => markNotificationRead(token, n.id)))
      } catch (error) {
        setResult((prev) => ({ ...prev, error }))
      } finally {
        reload()
      }
    },
    [reload],
  )

  return { ...result, reload, markRead, markAlertRead, busy }
}
