import {
  alertSchema,
  alertsSchema,
  commandsSchema,
  dailyEnergySchema,
  deviceSchema,
  energyPolicySchema,
  floorsSchema,
  householdDetailSchema,
  scenesSchema,
  undoResponseSchema,
  vendorCatalogSchema,
} from '../schemas/home.js'
import { apiRequest } from './api.js'

// API calls for one home (household): its device tree, alerts, scenes, commands
// and energy. Each takes the session token first, like fetchMe.

const home = (homeId) => `/homes/${encodeURIComponent(homeId)}`
const device = (deviceId) => `/devices/${encodeURIComponent(deviceId)}`

// Any member
export function fetchFloors(token, homeId, { signal } = {}) {
  return apiRequest(`${home(homeId)}/floors`, { token, signal, schema: floorsSchema })
}

export function fetchAlerts(token, homeId, { signal } = {}) {
  return apiRequest(`${home(homeId)}/alerts`, { token, signal, schema: alertsSchema })
}

export function fetchHouseholdDetail(token, householdId, { signal } = {}) {
  return apiRequest(`/households/${encodeURIComponent(householdId)}`, {
    token,
    signal,
    schema: householdDetailSchema,
  })
}

// The vendor catalog is the same for every home.
export function fetchVendors(token, { signal } = {}) {
  return apiRequest('/vendors', { token, signal, schema: vendorCatalogSchema })
}

// OWNER or MEMBER
export function fetchScenes(token, homeId, { signal } = {}) {
  return apiRequest(`${home(homeId)}/scenes`, { token, signal, schema: scenesSchema })
}

export function fetchCommands(token, homeId, { signal } = {}) {
  return apiRequest(`${home(homeId)}/commands`, { token, signal, schema: commandsSchema })
}

export function fetchEnergyPolicy(token, homeId, { signal } = {}) {
  return apiRequest(`${home(homeId)}/energy/policy`, { token, signal, schema: energyPolicySchema })
}

export function fetchDailyEnergy(token, homeId, days, { signal } = {}) {
  return apiRequest(`${home(homeId)}/energy/daily?days=${days}`, {
    token,
    signal,
    schema: dailyEnergySchema,
  })
}

// Actions
export function acknowledgeAlert(token, homeId, alertId) {
  return apiRequest(`${home(homeId)}/alerts/${encodeURIComponent(alertId)}/acknowledge`, {
    method: 'POST',
    token,
    schema: alertSchema,
  })
}

export function runScene(token, homeId, sceneId) {
  return apiRequest(`${home(homeId)}/scenes/${encodeURIComponent(sceneId)}/run`, {
    method: 'POST',
    token,
  })
}

export function runGoodNight(token, homeId) {
  return apiRequest(`${home(homeId)}/scenes/good-night`, { method: 'POST', token })
}

// Turns off the lights and ACs of a floor or room (areaId = floor or room id).
export function turnOffArea(token, homeId, areaId) {
  return apiRequest(`${home(homeId)}/areas/${encodeURIComponent(areaId)}/off`, {
    method: 'POST',
    token,
  })
}

// Turns on the lights and ACs of a floor or room that are off (faulty/offline ones are skipped).
export function turnOnArea(token, homeId, areaId) {
  return apiRequest(`${home(homeId)}/areas/${encodeURIComponent(areaId)}/on`, {
    method: 'POST',
    token,
  })
}

export function undoLastCommand(token, homeId) {
  return apiRequest(`${home(homeId)}/undo`, { method: 'POST', token, schema: undoResponseSchema })
}

// OWNER or MEMBER. body: { vendor, kind, name, roomId, params? } (params values are strings).
export function addDevice(token, homeId, body) {
  return apiRequest(`${home(homeId)}/devices`, { method: 'POST', body, token, schema: deviceSchema })
}

export function setDevicePower(token, deviceId, on) {
  return apiRequest(`${device(deviceId)}/${on ? 'on' : 'off'}`, {
    method: 'POST',
    token,
    schema: deviceSchema,
  })
}

export function updateDeviceSettings(token, deviceId, settings) {
  return apiRequest(`${device(deviceId)}/settings`, {
    method: 'PATCH',
    body: settings,
    token,
    schema: deviceSchema,
  })
}
