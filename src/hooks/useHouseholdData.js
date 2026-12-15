import { useCallback, useEffect, useState } from 'react'

// Loads a page's data for one household with `load(householdId, role, signal, resourceId)`,
// which must be a stable (module-level) function. Shared by the dashboard and the device pages.
// `resourceId` (optional) is one item the page is about, e.g. the device on Device detail.
// `reload()` refetches in the background (after an action), keeping the current data on screen.
// `patch(fn)` applies a live push: fn(data) returns the new data (see lib/liveUpdates.js).
export function useHouseholdData(householdId, role, load, resourceId = null) {
  // `key` ties the result to the household it was loaded for, so switching households
  // shows the loading state instead of the previous household's data.
  const key = householdId && role ? `${householdId}:${role}:${resourceId ?? ''}` : null
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    if (!key) return
    const controller = new AbortController()
    load(householdId, role, controller.signal, resourceId).then(
      (data) => setResult({ key, data, error: null }),
      (error) => {
        if (error.name === 'AbortError') return
        setResult((prev) => ({ key, data: prev.key === key ? prev.data : null, error }))
      },
    )
    return () => controller.abort()
  }, [key, householdId, role, load, resourceId, version])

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
