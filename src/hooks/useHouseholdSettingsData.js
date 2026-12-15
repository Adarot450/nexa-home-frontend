import { getToken } from '../lib/auth.js'
import { fetchFloors, fetchHouseholdDetail } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads Household settings for one household, in parallel: the household with its members,
// and the device tree (rooms and devices for guest permissions, and the device count for
// Delete). Owners and members; the page doesn't load it for guests.
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

async function loadHouseholdSettings(householdId, role, signal) {
  const token = getToken()
  const opts = { signal }
  const [detail, floors] = await Promise.all([
    fetchHouseholdDetail(token, householdId, opts),
    fetchFloors(token, householdId, opts),
  ])
  return { detail, floors }
}

export function useHouseholdSettingsData(householdId, role) {
  return useHouseholdData(householdId, role === 'GUEST' ? null : role, loadHouseholdSettings)
}
