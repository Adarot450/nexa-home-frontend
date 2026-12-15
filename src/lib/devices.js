// Pure helpers for the devices page, the Add device modal and Device detail. No React, no requests.

import { formatWatts, loadShare } from './dashboard.js'

export const KIND_LABEL = { LIGHT: 'Light', CLIMATE: 'Climate', POWER: 'Power plug', SENSOR: 'Sensor' }

// Kind filter tabs, in the design's order.
export const KIND_FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'LIGHT', label: 'Lights', icon: 'bulb' },
  { value: 'CLIMATE', label: 'Climate', icon: 'climate' },
  { value: 'POWER', label: 'Power', icon: 'plug' },
  { value: 'SENSOR', label: 'Sensors', icon: 'sensor' },
]

export const STATUS_FILTERS = [
  { value: 'ANY', label: 'Any status' },
  { value: 'FAULT', label: 'Faults' },
  { value: 'OFFLINE', label: 'Offline' },
]

// What each kind does, under its tile in the Add device modal.
export const KIND_HINT = {
  LIGHT: 'On/off + brightness',
  CLIMATE: 'On/off + setpoint',
  POWER: 'On/off + live watts',
  SENSOR: 'Read-only values',
}

// The rated-load param each kind takes when added (backend DeviceSpec). Others take none.
export const LOAD_PARAM = { LIGHT: 'ratedWatts', POWER: 'loadWatts' }

// Setpoint range and step for climate devices (PATCH /devices/{id}/settings: 16–30 °C).
export const SETPOINT = { min: 16, max: 30, step: 0.5 }

export function clampSetpoint(value) {
  return Math.min(SETPOINT.max, Math.max(SETPOINT.min, Math.round(value * 2) / 2))
}

export const EMPTY_FILTERS = { kind: 'ALL', status: 'ANY', query: '' }

export function isFiltering(filters) {
  return filters.kind !== 'ALL' || filters.status !== 'ANY' || filters.query.trim() !== ''
}

export function matchesFilters(device, { kind, status, query }) {
  if (kind !== 'ALL' && device.kind !== kind) return false
  if (status !== 'ANY' && device.status !== status) return false
  const q = query.trim().toLowerCase()
  if (!q) return true
  return device.name.toLowerCase().includes(q) || device.vendorName.toLowerCase().includes(q)
}

export function countBy(devices, key) {
  const counts = {}
  for (const device of devices) counts[device[key]] = (counts[device[key]] ?? 0) + 1
  return counts
}

// Rooms in house order with the floor name, each with the devices that pass the filters.
// While filtering, rooms with no match are left out.
export function roomSections(floors, filters) {
  const filtering = isFiltering(filters)
  return floors
    .flatMap((floor) => floor.rooms.map((room) => ({ room, floorName: floor.name })))
    .map((section) => ({
      ...section,
      devices: section.room.devices.filter((d) => matchesFilters(d, filters)),
    }))
    .filter((section) => !filtering || section.devices.length > 0)
}

export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

// The device with its room and floor, or null if this household doesn't have it.
export function findDevice(floors, deviceId) {
  for (const floor of floors) {
    for (const room of floor.rooms) {
      const device = room.devices.find((d) => d.id === deviceId)
      if (device) return { device, room, floor }
    }
  }
  return null
}

const isNumber = (value) => typeof value === 'number'

// Device detail's stat tiles, from what the device reports: [{ label, value, unit?, note? }].
// An OFFLINE device reports nothing, so only its power tile is left.
export function deviceStats(device, roomWatts) {
  const { readings } = device
  const stats = []
  if (isNumber(readings.temperature)) {
    const label = device.kind === 'CLIMATE' ? 'Current temperature' : 'Temperature'
    stats.push({ label, value: readings.temperature.toFixed(1), unit: '°C' })
  }
  if (isNumber(readings.humidity)) stats.push({ label: 'Humidity', value: Math.round(readings.humidity), unit: '%' })
  if ('motion' in readings) stats.push({ label: 'Motion', value: readings.motion ? 'Detected' : 'Clear' })
  if (isNumber(readings.battery)) stats.push({ label: 'Battery', value: Math.round(readings.battery), unit: '%' })
  if (device.kind === 'LIGHT' && isNumber(readings.brightness)) {
    stats.push({ label: 'Brightness', value: readings.brightness, unit: '%' })
  }
  if (device.kind !== 'SENSOR') {
    const note = roomWatts > 0 ? `${loadShare(device.powerWatts, roomWatts)}% of room load` : null
    stats.push({ label: 'Power draw', value: formatWatts(device.powerWatts), unit: 'W', note })
  }
  return stats
}

const STATUS_TEXT = {
  ONLINE: 'Online',
  OFF: 'Switched off',
  FAULT: 'Needs attention',
  OFFLINE: 'Unreachable',
}

// One status history line: the backend's message ("needs attention: compressor stuck",
// "unreachable", often empty), else a default for the status.
export function statusChangeText({ status, message }) {
  if (!message) return STATUS_TEXT[status]
  return message.charAt(0).toUpperCase() + message.slice(1)
}

const timeOfDay = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })
const dayAndTime = new Intl.DateTimeFormat('en-GB', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

// "Today 16:24", "Yesterday 00:58", else "Sun 13 Dec, 11:20".
export function formatChangedAt(iso, now) {
  const date = new Date(iso)
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000)
  if (days === 0) return `Today ${timeOfDay.format(date)}`
  if (days === 1) return `Yesterday ${timeOfDay.format(date)}`
  return dayAndTime.format(date)
}

// Metrics this device can be sent in Demo tools › Simulate a reading.
export function simulatableMetrics(device, metrics) {
  return metrics.filter((metric) => metric in device.readings)
}
