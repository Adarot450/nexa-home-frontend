import { getToken } from '../lib/auth.js'
import { fetchFloors, fetchRuleHistory, fetchRules } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads Automations for one household, in parallel: its rules, the latest rule runs (the most
// the backend returns, 200, for the last-result badges, the "fired today" count and Rule history)
// and the device tree (device names in the rule summaries).
// Owners and members only; the page doesn't load it for guests.
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

export const RUN_LIMIT = 200

async function loadAutomations(householdId, role, signal) {
  const token = getToken()
  const [rules, runs, floors] = await Promise.all([
    fetchRules(token, householdId, { signal }),
    fetchRuleHistory(token, householdId, RUN_LIMIT, { signal }),
    fetchFloors(token, householdId, { signal }),
  ])
  return { rules, runs, floors }
}

export function useAutomationsData(householdId, role) {
  return useHouseholdData(householdId, role === 'GUEST' ? null : role, loadAutomations)
}
