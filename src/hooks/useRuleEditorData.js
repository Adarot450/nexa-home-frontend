import { getToken } from '../lib/auth.js'
import { fetchFloors, fetchRules } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads the rule editor for one household, in parallel: its rules (the backend has no
// single-rule GET, so the page picks the one being edited) and the device tree the pickers use
// (live statuses and readings feed the warnings and "now" hints).
// Owners and members only; the page doesn't load it for guests.
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

async function loadRuleEditor(householdId, role, signal) {
  const token = getToken()
  const [rules, floors] = await Promise.all([
    fetchRules(token, householdId, { signal }),
    fetchFloors(token, householdId, { signal }),
  ])
  return { rules, floors }
}

export function useRuleEditorData(householdId, role) {
  return useHouseholdData(householdId, role === 'GUEST' ? null : role, loadRuleEditor)
}
