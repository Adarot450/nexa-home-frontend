import {
  alertSchema,
  alertsSchema,
  commandsSchema,
  dailyEnergySchema,
  energyCompareSchema,
  deviceHistorySchema,
  deviceSchema,
  energyPolicySchema,
  devicesSchema,
  groupSchema,
  householdDetailSchema,
  notificationSchema,
  notificationsSchema,
  scenesSchema,
  subscriptionSchema,
  subscriptionsSchema,
  ruleRunsSchema,
  ruleSchema,
  rulesSchema,
  topologyFloorSchema,
  topologyRoomSchema,
  topologySchema,
  sceneDetailSchema,
  sceneSchema,
  undoResponseSchema,
  vendorCatalogSchema,
} from '../schemas/home.js'
import { apiRequest } from './api.js'
import { buildFloors } from './floors.js'

// API calls for one home (household): its device tree, alerts, scenes, commands
// and energy. Each takes the session token first, like fetchMe.

const home = (homeId) => `/homes/${encodeURIComponent(homeId)}`
const device = (deviceId) => `/devices/${encodeURIComponent(deviceId)}`

// Any member. The house tree the pages use (floors → rooms → devices and groups, with watts
// summed per room and floor), joined from the topology and the device list, which the backend
// sends apart.
export async function fetchFloors(token, homeId, { signal } = {}) {
  const [topology, devices] = await Promise.all([
    apiRequest(`${home(homeId)}/floors`, { token, signal, schema: topologySchema }),
    apiRequest(`${home(homeId)}/devices`, { token, signal, schema: devicesSchema }),
  ])
  return buildFloors(topology, devices)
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

export function fetchRules(token, homeId, { signal } = {}) {
  return apiRequest(`${home(homeId)}/rules`, { token, signal, schema: rulesSchema })
}

// Newest first; limit is 1-200.
export function fetchRuleHistory(token, homeId, limit, { signal } = {}) {
  return apiRequest(`${home(homeId)}/rule-history?limit=${limit}`, { token, signal, schema: ruleRunsSchema })
}

export function fetchCommands(token, homeId, { signal } = {}) {
  return apiRequest(`${home(homeId)}/history`, { token, signal, schema: commandsSchema })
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

export function fetchEnergyCompare(token, homeId, { signal } = {}) {
  return apiRequest(`${home(homeId)}/energy/compare`, { token, signal, schema: energyCompareSchema })
}

// Actions
export function acknowledgeAlert(token, homeId, alertId) {
  return apiRequest(`${home(homeId)}/alerts/${encodeURIComponent(alertId)}/acknowledge`, {
    method: 'POST',
    token,
    schema: alertSchema,
  })
}

export function resolveAlert(token, homeId, alertId) {
  return apiRequest(`${home(homeId)}/alerts/${encodeURIComponent(alertId)}/resolve`, {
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

// One scene with its steps, in run order.
export function fetchScene(token, homeId, sceneId, { signal } = {}) {
  return apiRequest(`${home(homeId)}/scenes/${encodeURIComponent(sceneId)}`, {
    token,
    signal,
    schema: sceneDetailSchema,
  })
}

// Scenes, OWNER or MEMBER. body: { name, steps: [{ deviceId, action, settingKey?, settingValue? }] }.
// There is no update: a changed scene is saved as a new one (see ScenesPage).
export function createScene(token, homeId, body) {
  return apiRequest(`${home(homeId)}/scenes`, { method: 'POST', body, token, schema: sceneSchema })
}

export function deleteScene(token, homeId, sceneId) {
  return apiRequest(`${home(homeId)}/scenes/${encodeURIComponent(sceneId)}`, { method: 'DELETE', token })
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

// Applies the policy to the devices as one undoable command (FAULT/OFFLINE devices are skipped).
export function setEnergyPolicy(token, homeId, policy) {
  return apiRequest(`${home(homeId)}/energy/policy`, {
    method: 'PUT',
    body: { policy },
    token,
    schema: energyPolicySchema,
  })
}

export function undoLastCommand(token, homeId) {
  return apiRequest(`${home(homeId)}/undo`, { method: 'POST', token, schema: undoResponseSchema })
}

// Runs the last undone command again. `undone` is false when there was nothing to redo (a new
// command clears the backend's redo stack).
export function redoLastCommand(token, homeId) {
  return apiRequest(`${home(homeId)}/redo`, { method: 'POST', token, schema: undoResponseSchema })
}

// Automation rules, OWNER or MEMBER. body: { name, trigger, conditions, actions, cooldownSeconds,
// enabled } (see toRuleRequest in lib/automations.js). PUT replaces the whole rule.
const rule = (ruleId) => `/rules/${encodeURIComponent(ruleId)}`

export function createRule(token, homeId, body) {
  return apiRequest(`${home(homeId)}/rules`, { method: 'POST', body, token, schema: ruleSchema })
}

export function updateRule(token, ruleId, body) {
  return apiRequest(rule(ruleId), { method: 'PUT', body, token, schema: ruleSchema })
}

export function setRuleEnabled(token, ruleId, enabled) {
  return apiRequest(`${rule(ruleId)}/enabled?enabled=${enabled}`, { method: 'PATCH', token, schema: ruleSchema })
}

export function deleteRule(token, ruleId) {
  return apiRequest(rule(ruleId), { method: 'DELETE', token })
}

// OWNER or MEMBER. body: { vendor, kind, name, roomId, params? } (params values are strings).
export function addDevice(token, homeId, body) {
  return apiRequest(`${home(homeId)}/devices`, { method: 'POST', body, token, schema: deviceSchema })
}

// Rooms & groups, OWNER or MEMBER.
export function addFloor(token, homeId, name) {
  return apiRequest(`${home(homeId)}/floors`, { method: 'POST', body: { name }, token, schema: topologyFloorSchema })
}

export function addRoom(token, homeId, floorId, name) {
  return apiRequest(`${home(homeId)}/floors/${encodeURIComponent(floorId)}/rooms`, {
    method: 'POST',
    body: { name },
    token,
    schema: topologyRoomSchema,
  })
}

export function renameFloor(token, homeId, floorId, name) {
  return apiRequest(`${home(homeId)}/floors/${encodeURIComponent(floorId)}`, {
    method: 'PATCH',
    body: { name },
    token,
    schema: topologyFloorSchema,
  })
}

export function renameRoom(token, homeId, roomId, name) {
  return apiRequest(`${home(homeId)}/rooms/${encodeURIComponent(roomId)}`, {
    method: 'PATCH',
    body: { name },
    token,
    schema: topologyRoomSchema,
  })
}

// Only an empty floor: 409 FLOOR_NOT_EMPTY while it has rooms.
export function deleteFloor(token, homeId, floorId) {
  return apiRequest(`${home(homeId)}/floors/${encodeURIComponent(floorId)}`, { method: 'DELETE', token })
}

// Only a room with no devices (409 ROOM_NOT_EMPTY). Its groups are deleted with it.
export function deleteRoom(token, homeId, roomId) {
  return apiRequest(`${home(homeId)}/rooms/${encodeURIComponent(roomId)}`, { method: 'DELETE', token })
}

// body: { name, deviceIds, parentGroupId } (at least one device). Devices must be in the room and in
// no other group, a parent group included. parentGroupId (same room) makes it a subgroup; null doesn't.
export function addGroup(token, homeId, roomId, body) {
  return apiRequest(`${home(homeId)}/rooms/${encodeURIComponent(roomId)}/groups`, {
    method: 'POST',
    body,
    token,
    schema: groupSchema,
  })
}

// Changes some of a group's { name, deviceIds, parentGroupId }, with the same rules as addGroup. PUT
// replaces all three (no parentGroupId moves a subgroup out of its parent), so the rest is sent as is.
export function updateGroup(token, homeId, group, changes) {
  const { name, deviceIds, parentGroupId } = group
  return apiRequest(`${home(homeId)}/groups/${encodeURIComponent(group.id)}`, {
    method: 'PUT',
    body: { name, deviceIds, parentGroupId, ...changes },
    token,
    schema: groupSchema,
  })
}

// Only ungroups its devices; they stay in their room. Its subgroups move up to the room's top level.
export function deleteGroup(token, homeId, groupId) {
  return apiRequest(`${home(homeId)}/groups/${encodeURIComponent(groupId)}`, { method: 'DELETE', token })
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

// Device detail. Any member: history and follow/unfollow (subscriptions are the caller's own).
export function fetchDeviceHistory(token, deviceId, limit, { signal } = {}) {
  return apiRequest(`${device(deviceId)}/history?limit=${limit}`, { token, signal, schema: deviceHistorySchema })
}

export function fetchSubscriptions(token, { signal } = {}) {
  return apiRequest('/subscriptions', { token, signal, schema: subscriptionsSchema })
}

// One metric (temperature, humidity, motion, battery, powerW), or none (null) for every metric.
// 409 ALREADY_SUBSCRIBED if the user already follows that.
export function followDevice(token, deviceId, metric = null) {
  const body = metric ? { deviceId, metric } : { deviceId }
  return apiRequest('/subscriptions', { method: 'POST', body, token, schema: subscriptionSchema })
}

export function unfollow(token, subscriptionId) {
  return apiRequest(`/subscriptions/${encodeURIComponent(subscriptionId)}`, { method: 'DELETE', token })
}

// OWNER only.
export function deleteDevice(token, deviceId) {
  return apiRequest(device(deviceId), { method: 'DELETE', token })
}

// Demo tools, OWNER or MEMBER. Each change is pushed live and may raise an alert.
export function simulateReading(token, deviceId, metric, value) {
  return apiRequest(`${device(deviceId)}/readings`, {
    method: 'POST',
    body: { metric, value },
    token,
    schema: deviceSchema,
  })
}

export function forceFault(token, deviceId, reason) {
  return apiRequest(`${device(deviceId)}/fault`, {
    method: 'POST',
    body: reason ? { reason } : {},
    token,
    schema: deviceSchema,
  })
}

export function setDeviceOffline(token, deviceId) {
  return apiRequest(`${device(deviceId)}/offline`, { method: 'POST', token, schema: deviceSchema })
}

export function reconnectDevice(token, deviceId) {
  return apiRequest(`${device(deviceId)}/reconnect`, { method: 'POST', token, schema: deviceSchema })
}

// Notifications are the caller's own, across every household (not per home).
export function fetchNotifications(token, { signal } = {}) {
  return apiRequest('/notifications', { token, signal, schema: notificationsSchema })
}

export function markNotificationRead(token, notificationId) {
  return apiRequest(`/notifications/${encodeURIComponent(notificationId)}/read`, {
    method: 'POST',
    token,
    schema: notificationSchema,
  })
}
