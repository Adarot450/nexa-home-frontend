import { useCallback, useEffect, useState } from 'react'
import { getToken } from '../lib/auth.js'
import {
  fetchAlerts,
  fetchCommands,
  fetchDailyEnergy,
  fetchEnergyPolicy,
  fetchFloors,
  fetchHouseholdDetail,
  fetchScenes,
} from '../lib/home.js'

// Loads everything the dashboard shows for one household, in parallel.
// Owners and members get scenes, the undo stack and energy too; guests get their own
// access rules instead (those endpoints return 403 to a guest).
// `reload()` refetches in the background (after an action), keeping the current data on screen.
// `patch(fn)` applies a live push: fn(data) returns the new data (see lib/liveUpdates.js).

async function loadDashboard(householdId, role, signal) {
  const token = getToken()
  const opts = { signal }
  if (role === 'GUEST') {
    const [floors, alerts, household] = await Promise.all([
      fetchFloors(token, householdId, opts),
      fetchAlerts(token, householdId, opts),
      fetchHouseholdDetail(token, householdId, opts),
    ])
    return { floors, alerts, household }
  }
  const [floors, alerts, scenes, commands, policy, energyDays] = await Promise.all([
    fetchFloors(token, householdId, opts),
    fetchAlerts(token, householdId, opts),
    fetchScenes(token, householdId, opts),
    fetchCommands(token, householdId, opts),
    fetchEnergyPolicy(token, householdId, opts),
    // 8 days: today plus the same weekday last week, for the comparison.
    fetchDailyEnergy(token, householdId, 8, opts),
  ])
  return { floors, alerts, scenes, commands, policy, energyDays }
}

export function useDashboardData(householdId, role) {
  // `key` ties the result to the household it was loaded for, so switching households
  // shows the loading state instead of the previous household's data.
  const key = householdId && role ? `${householdId}:${role}` : null
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!key) return
    const controller = new AbortController()
    loadDashboard(householdId, role, controller.signal).then(
      (data) => setResult({ key, data, error: null }),
      (error) => {
        if (error.name === 'AbortError') return
        setResult((prev) => ({ key, data: prev.key === key ? prev.data : null, error }))
      },
    )
    return () => controller.abort()
  }, [key, householdId, role, version])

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
