import { getToken } from '../lib/auth.js'
import { fetchFloors, fetchHouseholdDetail, fetchVendors } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads what the devices page shows for one household, in parallel: the device tree
// (grouped by floor and room, with live watts). Owners and members also get the vendor
// catalog for the Add device modal; guests get their own access rules instead.
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

async function loadDevices(householdId, role, signal) {
  const token = getToken()
  const opts = { signal }
  if (role === 'GUEST') {
    const [floors, household] = await Promise.all([
      fetchFloors(token, householdId, opts),
      fetchHouseholdDetail(token, householdId, opts),
    ])
    return { floors, household, vendors: [] }
  }
  const [floors, vendors] = await Promise.all([
    fetchFloors(token, householdId, opts),
    fetchVendors(token, opts),
  ])
  return { floors, vendors, household: null }
}

export function useDevicesData(householdId, role) {
  return useHouseholdData(householdId, role, loadDevices)
}
