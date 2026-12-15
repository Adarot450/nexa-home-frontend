// Pure helpers for My subscriptions (`/subscriptions`): grouping the user's subscriptions by
// household and the values each row shows. No React, no requests.
import { deviceIcon, formatWatts } from './dashboard.js'
import { findDevice } from './devices.js'
import { applyDevice, applyReading } from './liveUpdates.js'

// The households (in /me order) whose devices the user follows and is still a member of.
export function followedHomeIds(subscriptions, households) {
  const followed = new Set(subscriptions.map((s) => s.homeId))
  return households.filter((h) => followed.has(h.id)).map((h) => h.id)
}

// [{ household, rows }] in /me order, then `left` (the subscriptions whose household the user has
// left; the backend keeps them but stops pushing their readings). Each row is
// { subscription, device } with `device` null when it was deleted (or the household's floors
// weren't loaded).
export function subscriptionGroups(subscriptions, households, floorsByHome) {
  const toRow = (subscription) => {
    const floors = floorsByHome[subscription.homeId]
    const found = floors ? findDevice(floors, subscription.deviceId) : null
    return { subscription, device: found?.device ?? null }
  }
  const groups = households
    .map((household) => ({
      household,
      rows: subscriptions.filter((s) => s.homeId === household.id).map(toRow),
    }))
    .filter((group) => group.rows.length > 0)
  const memberOf = new Set(households.map((h) => h.id))
  const left = subscriptions.filter((s) => !memberOf.has(s.homeId)).map((subscription) => ({ subscription, device: null }))
  return { groups, left }
}

// Rows whose readings can come in now: the device exists and isn't OFFLINE.
export function liveStreamCount(groups) {
  return groups.reduce(
    (sum, group) => sum + group.rows.filter((row) => row.device && row.device.status !== 'OFFLINE').length,
    0,
  )
}

const METRIC_LABEL = {
  temperature: 'temperature',
  humidity: 'humidity',
  motion: 'motion',
  battery: 'battery',
  powerW: 'power draw',
}

const METRIC_ICON = { temperature: 'thermo', humidity: 'droplet', motion: 'motion', battery: 'battery' }

// What the row follows: one metric, or (metric null) every metric the device reports.
export function metricLabel(metric) {
  return metric ? (METRIC_LABEL[metric] ?? metric) : 'every reading'
}

export function subscriptionIcon(subscription, device) {
  if (!device) return 'eye'
  return METRIC_ICON[subscription.metric] ?? deviceIcon(device)
}

const isNumber = (value) => typeof value === 'number'

// One metric's current value as { key, value, unit? }, or null if the device doesn't report it.
function metricValue(device, metric) {
  const { readings } = device
  switch (metric) {
    case 'temperature':
      return isNumber(readings.temperature) ? { key: metric, value: readings.temperature.toFixed(1), unit: '°C' } : null
    case 'humidity':
      return isNumber(readings.humidity) ? { key: metric, value: Math.round(readings.humidity), unit: '%' } : null
    case 'battery':
      return isNumber(readings.battery) ? { key: metric, value: Math.round(readings.battery), unit: '% battery' } : null
    case 'motion':
      return 'motion' in readings ? { key: metric, value: readings.motion ? 'Motion' : 'No motion' } : null
    case 'powerW':
      return device.kind === 'SENSOR' ? null : { key: metric, value: formatWatts(device.powerWatts), unit: 'W' }
    default:
      return null
  }
}

const ALL_METRICS = ['powerW', 'temperature', 'humidity', 'motion', 'battery']

// The values a row shows: its metric, or every metric the device reports. Empty when OFFLINE
// (an OFFLINE device reports nothing).
export function subscriptionValues(subscription, device) {
  if (device.status === 'OFFLINE') return []
  const metrics = subscription.metric ? [subscription.metric] : ALL_METRICS
  return metrics.map((metric) => metricValue(device, metric)).filter(Boolean)
}

// Live pushes (see hooks/useFollowFeed.js). A reading updates its device in whichever household
// has it and records when it came, per device and per device + metric (`lastReadingAt`).
export function applyFollowReading(data, reading, receivedAt) {
  const { deviceId, metric } = reading
  const at = reading.timestamp ?? receivedAt
  const floorsByHome = Object.fromEntries(
    Object.entries(data.floorsByHome).map(([homeId, floors]) => [homeId, applyReading(floors, reading)]),
  )
  return { ...data, floorsByHome, lastAt: { ...data.lastAt, [deviceId]: at, [`${deviceId}:${metric}`]: at } }
}

// A pushed DeviceDto. `found: false` (a device this page hasn't loaded, or moved): refetch.
export function applyFollowDevice(data, device) {
  const floors = data.floorsByHome[device.homeId]
  if (!floors) return { data, found: false }
  const result = applyDevice(floors, device)
  return { data: { ...data, floorsByHome: { ...data.floorsByHome, [device.homeId]: result.floors } }, found: result.found }
}

// When the row's last reading came in (ISO), or undefined before any push.
export function lastReadingAt(lastAt, subscription) {
  return lastAt[subscription.metric ? `${subscription.deviceId}:${subscription.metric}` : subscription.deviceId]
}
