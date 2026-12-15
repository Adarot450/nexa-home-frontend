import { getToken } from '../lib/auth.js'
import { fetchCommands, fetchHouseholdDetail } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads Command history for one household, in parallel: the commands (the undo stack, newest
// first) and the household's members (names and roles for "Who"). Owners and members only; the page doesn't load it for guests.
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

async function loadHistory(householdId, role, signal) {
  const token = getToken()
  const [commands, household] = await Promise.all([
    fetchCommands(token, householdId, { signal }),
    fetchHouseholdDetail(token, householdId, { signal }),
  ])
  return { commands, members: household.members }
}

export function useHistoryData(householdId, role) {
  return useHouseholdData(householdId, role === 'GUEST' ? null : role, loadHistory)
}
