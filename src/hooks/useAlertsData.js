import { getToken } from '../lib/auth.js'
import { fetchAlerts, fetchFloors, fetchHouseholdDetail } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads the Alerts center for one household, in parallel: every alert (newest first), the device
// tree (each alert's room and floor) and the members (who acknowledged or resolved it). All three
// are open to any member, guests included.
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

async function loadAlerts(householdId, role, signal) {
  const token = getToken()
  const [alerts, floors, household] = await Promise.all([
    fetchAlerts(token, householdId, { signal }),
    fetchFloors(token, householdId, { signal }),
    fetchHouseholdDetail(token, householdId, { signal }),
  ])
  return { alerts, floors, members: household.members }
}

export function useAlertsData(householdId, role) {
  return useHouseholdData(householdId, role, loadAlerts)
}
