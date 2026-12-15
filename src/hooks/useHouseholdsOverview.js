import { useCallback, useEffect, useState } from 'react'
import { getToken } from '../lib/auth.js'
import { fetchAlerts, fetchFloors } from '../lib/home.js'

// Loads Your households: each household's device tree and alerts, all in parallel. One
// household failing doesn't hide the others: its entry is { error } instead of { floors, alerts }.
// `householdIds` = the user's households from /me, joined with "," (a stable key).
// Returns { data: { [householdId]: entry } | null, loading, reload }. reload() keeps the
// current data on screen while it refetches.

async function loadOverview(householdIds, signal) {
  const token = getToken()
  const ids = householdIds.split(',')
  const results = await Promise.allSettled(
    ids.map((id) =>
      Promise.all([fetchFloors(token, id, { signal }), fetchAlerts(token, id, { signal })]),
    ),
  )
  return Object.fromEntries(
    results.map((result, i) => {
      if (result.status === 'fulfilled') return [ids[i], { floors: result.value[0], alerts: result.value[1] }]
      if (!signal.aborted) console.error(`Loading floors and alerts of household ${ids[i]} failed`, result.reason)
      return [ids[i], { error: result.reason }]
    }),
  )
}

export function useHouseholdsOverview(householdIds) {
  const key = householdIds || null
  const [result, setResult] = useState({ key: null, data: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!key) return
    const controller = new AbortController()
    loadOverview(key, controller.signal).then((data) => {
      if (!controller.signal.aborted) setResult({ key, data })
    })
    return () => controller.abort()
  }, [key, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const current = result.key === key
  return { data: current ? result.data : null, loading: Boolean(key) && !current, reload }
}
