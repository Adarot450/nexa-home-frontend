import { getToken } from '../lib/auth.js'
import { fetchFloors, fetchScenes } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads the Scenes page for one household, in parallel: its scenes (with their steps) and the
// device tree the step editor picks from (live statuses show which steps would be skipped).
// Owners and members only; the page doesn't load it for guests.
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

async function loadScenes(householdId, role, signal) {
  const token = getToken()
  const [scenes, floors] = await Promise.all([
    fetchScenes(token, householdId, { signal }),
    fetchFloors(token, householdId, { signal }),
  ])
  return { scenes, floors }
}

export function useScenesData(householdId, role) {
  return useHouseholdData(householdId, role === 'GUEST' ? null : role, loadScenes)
}
