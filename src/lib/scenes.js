// Pure helpers for the Scenes page: the step editor's options and the API's step shape.
// No React, no requests.

// What a step can do to each kind of device. Sensors can't be switched, so they get none.
const OPS = {
  LIGHT: ['ON', 'OFF', 'SET_BRIGHTNESS'],
  CLIMATE: ['ON', 'OFF', 'SET_SETPOINT'],
  POWER: ['ON', 'OFF'],
  SENSOR: [],
}

export const OP_LABEL = {
  ON: 'Turn on',
  OFF: 'Turn off',
  SET_BRIGHTNESS: 'Set brightness',
  SET_SETPOINT: 'Set setpoint',
}

export const SETTING_KEY = { SET_BRIGHTNESS: 'brightness', SET_SETPOINT: 'setpoint' }
const OP_FOR_KEY = { brightness: 'SET_BRIGHTNESS', setpoint: 'SET_SETPOINT' }
const DEFAULT_VALUE = { SET_BRIGHTNESS: 50, SET_SETPOINT: 24 }

export const KIND_ICON = { LIGHT: 'bulb', CLIMATE: 'climate', POWER: 'plug', SENSOR: 'sensor' }

export function opsFor(kind) {
  return OPS[kind] ?? []
}

export const isSetOp = (op) => op in SETTING_KEY

// Devices a step can target, grouped by room for the picker: [{ label, devices }].
export function deviceGroups(floors) {
  return floors.flatMap((floor) =>
    floor.rooms
      .map((room) => ({
        label: `${floor.name} · ${room.name}`,
        devices: room.devices.filter((device) => opsFor(device.kind).length > 0),
      }))
      .filter((group) => group.devices.length > 0),
  )
}

export function devicesById(floors) {
  const map = new Map()
  for (const floor of floors) for (const room of floor.rooms) for (const d of room.devices) map.set(d.id, d)
  return map
}

let nextKey = 0
const key = () => `step-${++nextKey}`

export function emptyStep() {
  return { key: key(), deviceId: '', op: 'ON', value: null }
}

// API step → editor step. An unknown setting key is kept as ON, which saving would change,
// but the backend only accepts brightness and setpoint, so it can't happen today.
export function stepFromDto(step) {
  if (step.action !== 'SET') return { key: key(), deviceId: step.deviceId, op: step.action, value: null }
  const op = OP_FOR_KEY[step.settingKey] ?? 'ON'
  const value = Number(step.settingValue)
  return { key: key(), deviceId: step.deviceId, op, value: Number.isFinite(value) ? value : DEFAULT_VALUE[op] }
}

// Picking another device keeps the action when the new device can do it, else turns it on.
export function withDevice(step, device) {
  const op = device && opsFor(device.kind).includes(step.op) ? step.op : 'ON'
  return { ...step, deviceId: device?.id ?? '', op, value: op === step.op ? step.value : null }
}

export function withOp(step, op) {
  return { ...step, op, value: isSetOp(op) ? (step.value ?? DEFAULT_VALUE[op]) : null }
}

export function clampBrightness(value) {
  return Math.min(100, Math.max(0, Math.round(value)))
}

// Parsed form → SceneRequest body. settingValue is a string, as the backend stores it.
export function toSceneRequest({ name, steps }) {
  return {
    name,
    steps: steps.map((step) =>
      isSetOp(step.op)
        ? { deviceId: step.deviceId, action: 'SET', settingKey: SETTING_KEY[step.op], settingValue: String(step.value) }
        : { deviceId: step.deviceId, action: step.op },
    ),
  }
}

// What the form holds, without React keys, to tell whether there are unsaved changes.
export function formSnapshot({ name, steps }) {
  return JSON.stringify({ name, steps: steps.map(({ deviceId, op, value }) => [deviceId, op, value]) })
}

// Why a step won't run right now (the backend skips it), or null. FAULT devices can still be
// turned off; OFFLINE ones are always skipped.
export function stepWarning(device, op) {
  if (!device) return 'This device no longer exists. Remove the step to save.'
  if (device.status === 'OFFLINE') return 'Offline now. This step is skipped until it reconnects.'
  if (device.status === 'FAULT' && op !== 'OFF') return 'In FAULT now. This step is skipped until it’s fixed.'
  return null
}

export function formatValue(op, value) {
  return op === 'SET_SETPOINT' ? `${value.toFixed(1)}°` : `${value}%`
}
