import { getToken } from '../lib/auth.js'
import { fetchFloors } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads the household's tree for the Rooms & groups page: floors → rooms → devices and groups,
// with live watts. Any member can read it. Returns { data, error, loading, reload, patch }.

async function loadRooms(householdId, role, signal) {
  const floors = await fetchFloors(getToken(), householdId, { signal })
  return { floors }
}

export function useRoomsData(householdId, role) {
  return useHouseholdData(householdId, role, loadRooms)
}
