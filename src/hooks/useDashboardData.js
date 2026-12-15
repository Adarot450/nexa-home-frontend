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
import { useHouseholdData } from './useHouseholdData.js'

// Loads everything the dashboard shows for one household, in parallel.
// Owners and members get scenes, the undo stack and energy too; guests get their own
// access rules instead (those endpoints return 403 to a guest).
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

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
  return useHouseholdData(householdId, role, loadDashboard)
}
