import { getToken } from '../lib/auth.js'
import { fetchFloors, fetchScene, fetchScenes } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads the Scenes page for one household, in parallel: its scenes and the device tree the step
// editor picks from (live statuses show which steps would be skipped). The scene list has only
// step counts, so each scene's steps are fetched too (`stepList`, in run order).
// Owners and members only; the page doesn't load it for guests.
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

async function loadScenesWithSteps(token, householdId, signal) {
  const scenes = await fetchScenes(token, householdId, { signal })
  const details = await Promise.all(scenes.map((scene) => fetchScene(token, householdId, scene.id, { signal })))
  return scenes.map((scene, i) => ({ ...scene, stepList: details[i].steps }))
}

async function loadScenes(householdId, role, signal) {
  const token = getToken()
  const [scenes, floors] = await Promise.all([
    loadScenesWithSteps(token, householdId, signal),
    fetchFloors(token, householdId, { signal }),
  ])
  return { scenes, floors }
}

export function useScenesData(householdId, role) {
  return useHouseholdData(householdId, role === 'GUEST' ? null : role, loadScenes)
}
