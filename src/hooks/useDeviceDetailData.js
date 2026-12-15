import { getToken } from '../lib/auth.js'
import { findDevice } from '../lib/devices.js'
import { fetchDeviceHistory, fetchFloors, fetchHouseholdDetail, fetchSubscriptions } from '../lib/home.js'
import { useHouseholdData } from './useHouseholdData.js'

// Loads Device detail for one device of the current household: the device tree (the device
// with its room and floor, kept live by useLiveFloors), the user's own subscriptions (for
// Follow) and, for a guest, their access rules. Its status history is only asked for once the
// device is found in this household, so a foreign or unknown id shows "not found".
// Returns { data, error, loading, reload, patch } (see useHouseholdData).

export const HISTORY_LIMIT = 20

async function loadDeviceDetail(householdId, role, signal, deviceId) {
  const token = getToken()
  const opts = { signal }
  const [floors, subscriptions, household] = await Promise.all([
    fetchFloors(token, householdId, opts),
    fetchSubscriptions(token, opts),
    role === 'GUEST' ? fetchHouseholdDetail(token, householdId, opts) : null,
  ])
  const history = findDevice(floors, deviceId)
    ? await fetchDeviceHistory(token, deviceId, HISTORY_LIMIT, opts)
    : []
  return { floors, subscriptions, household, history }
}

export function useDeviceDetailData(householdId, role, deviceId) {
  return useHouseholdData(householdId, deviceId ? role : null, loadDeviceDetail, deviceId)
}
