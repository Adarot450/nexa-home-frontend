import { getToken } from '../lib/auth.js'
import { MAX_DAYS } from '../lib/energy.js'
import { fetchDailyEnergy, fetchEnergyCompare, fetchEnergyPolicy, fetchFloors } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads the Energy page for one household, in parallel: the active policy, every policy's
// estimate (compare), the last 90 days of consumption (the 7/30-day ranges are cut from it) and
// the device tree (live top consumers, and how many devices Away would turn off).
// Owners and members only; the page doesn't load it for guests.
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

async function loadEnergy(householdId, role, signal) {
  const token = getToken()
  const opts = { signal }
  const [policy, compare, days, floors] = await Promise.all([
    fetchEnergyPolicy(token, householdId, opts),
    fetchEnergyCompare(token, householdId, opts),
    fetchDailyEnergy(token, householdId, MAX_DAYS, opts),
    fetchFloors(token, householdId, opts),
  ])
  return { policy, compare, days, floors }
}

export function useEnergyData(householdId, role) {
  return useHouseholdData(householdId, role === 'GUEST' ? null : role, loadEnergy)
}
