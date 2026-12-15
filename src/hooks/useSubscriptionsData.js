import { useCallback, useEffect, useState } from 'react'
import { getToken } from '../lib/auth.js'
import { fetchFloors, fetchSubscriptions } from '../lib/home.js'

// Loads My subscriptions: the user's own subscriptions (every household), then, in parallel,
// the device tree of each household they follow devices in and still belong to (names, kinds,
// statuses and current readings). Unlike useHouseholdData this isn't tied to the current
// household. `householdIds` = the user's households from /me, joined with "," (a stable key).
// Returns { data, error, loading, reload, patch }, as useHouseholdData does.
// data = { subscriptions, floorsByHome: { [homeId]: floors }, lastAt: { [key]: ISO time } }
// (lastAt is filled by live readings, see lib/subscriptions.js).

async function loadSubscriptions(householdIds, signal) {
  const token = getToken()
  const subscriptions = await fetchSubscriptions(token, { signal })
  const memberOf = new Set(householdIds ? householdIds.split(',') : [])
  const homeIds = [...new Set(subscriptions.map((s) => s.homeId))].filter((id) => memberOf.has(id))
  const floors = await Promise.all(homeIds.map((homeId) => fetchFloors(token, homeId, { signal })))
  return {
    subscriptions,
    floorsByHome: Object.fromEntries(homeIds.map((homeId, i) => [homeId, floors[i]])),
    lastAt: {},
  }
}

export function useSubscriptionsData(userId, householdIds) {
  const key = userId ? `${userId}:${householdIds}` : null
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!key) return
    const controller = new AbortController()
    loadSubscriptions(householdIds, controller.signal).then(
      // A refetch keeps the reading times already received.
      (data) => setResult((prev) => ({ key, data: { ...data, lastAt: (prev.key === key && prev.data?.lastAt) || {} }, error: null })),
      (error) => {
        if (error.name === 'AbortError') return
        setResult((prev) => ({ key, data: prev.key === key ? prev.data : null, error }))
      },
    )
    return () => controller.abort()
  }, [key, householdIds, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const patch = useCallback(
    (update) =>
      setResult((prev) => (prev.key === key && prev.data ? { ...prev, data: update(prev.data) } : prev)),
    [key],
  )
  const current = result.key === key
  return {
    data: current ? result.data : null,
    error: current ? result.error : null,
    loading: Boolean(key) && !current,
    reload,
    patch,
  }
}
