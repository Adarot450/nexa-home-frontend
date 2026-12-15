// Pure helpers for the devices page and the Add device modal. No React, no requests.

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
