// Pure helpers that turn API data into what the dashboard shows. No React, no requests.

const wattsFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
export const formatWatts = (watts) => wattsFormat.format(watts)

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})
const shortTimeFormat = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' })
export const formatTime = (iso) => timeFormat.format(new Date(iso))
export const formatShortTime = (iso) => shortTimeFormat.format(new Date(iso))

const dateFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
export const formatToday = (now) => dateFormat.format(now)

export function greeting(now) {
  const hour = now.getHours()
  if (hour < 5 || hour >= 18) return 'Good evening'
  if (hour < 12) return 'Good morning'
  return 'Good afternoon'
}

// "turn off Living Floor Lamp" → "Turn off Living Floor Lamp" (command descriptions).
export const sentenceCase = (text) => text.charAt(0).toUpperCase() + text.slice(1)

export const firstName = (name) => name.trim().split(/\s+/)[0]

export function allDevices(floors) {
  return floors.flatMap((floor) => floor.rooms.flatMap((room) => room.devices))
}

const isOn = (device) => device.readings.on === true && device.status === 'ONLINE'

const isSwitchable = (device) => device.kind === 'LIGHT' || device.kind === 'CLIMATE'

// What "Good Night" and "Turn off room/floor" switch off: lights and ACs that are on.
export function switchableOnCount(devices) {
  return devices.filter((d) => isSwitchable(d) && isOn(d)).length
}

// The room/floor power button, mirroring the backend's area on/off rules:
// anything on → 'off'; else lights or ACs that are switched off → 'on'; else nothing to do (null).
export function areaPowerAction(devices) {
  if (switchableOnCount(devices) > 0) return 'off'
  if (devices.some((d) => isSwitchable(d) && d.status === 'OFF')) return 'on'
  return null
}

export function deviceHealth(devices) {
  return {
    total: devices.length,
    online: devices.filter((d) => d.status === 'ONLINE').length,
    faults: devices.filter((d) => d.status === 'FAULT').length,
    offline: devices.filter((d) => d.status === 'OFFLINE').length,
  }
}

// Room subtitle: "3 of 5 on · 24.6 °C · 48% RH". Sensors count in the total, not as "on".
export function roomSummary(room) {
  const on = room.devices.filter((d) => d.kind !== 'SENSOR' && isOn(d)).length
  const parts = [`${on} of ${room.devices.length} on`]
  const sensors = room.devices.filter((d) => d.kind === 'SENSOR' && d.status === 'ONLINE')
  const temperature = sensors.find((d) => typeof d.readings.temperature === 'number')
  const humidity = sensors.find((d) => typeof d.readings.humidity === 'number')
  if (temperature) parts.push(`${temperature.readings.temperature.toFixed(1)} °C`)
  if (humidity) parts.push(`${Math.round(humidity.readings.humidity)}% RH`)
  if (sensors.some((d) => d.readings.motion === true)) parts.push('motion now')
  return parts.join(' · ')
}

// "Living Ceiling Light" in "Living Room" → "Ceiling Light"; "Bedroom AC" in "Bedroom" → "AC".
export function shortDeviceName(device, roomName) {
  const prefixes = [roomName, roomName.split(/\s+/)[0]]
  for (const prefix of prefixes) {
    if (device.name.toLowerCase().startsWith(`${prefix.toLowerCase()} `)) {
      return device.name.slice(prefix.length + 1)
    }
  }
  return device.name
}

function sensorIcon(readings) {
  if (typeof readings.humidity === 'number') return 'droplet'
  if (typeof readings.temperature === 'number') return 'thermo'
  if ('motion' in readings) return 'motion'
  return 'sensor'
}

const KIND_ICON = { LIGHT: 'bulb', POWER: 'plug', CLIMATE: 'climate' }

export function deviceIcon(device) {
  return device.kind === 'SENSOR' ? sensorIcon(device.readings) : KIND_ICON[device.kind]
}

function sensorText(readings) {
  const parts = []
  if (typeof readings.temperature === 'number') parts.push(`${readings.temperature.toFixed(1)} °C`)
  if (typeof readings.humidity === 'number') parts.push(`${Math.round(readings.humidity)}%`)
  if ('motion' in readings) parts.push(readings.motion ? 'Motion' : 'No motion')
  if (typeof readings.battery === 'number') parts.push(`${Math.round(readings.battery)}%`)
  return parts.join(' · ')
}

// One chip in a room card: { tone: on|off|fault|offline, icon, text }.
export function deviceChip(device, roomName) {
  const name = shortDeviceName(device, roomName)
  const { readings } = device
  if (device.status === 'FAULT') return { tone: 'fault', icon: 'alert', text: `${name} fault` }
  if (device.status === 'OFFLINE') return { tone: 'offline', icon: deviceIcon(device), text: `${name} offline` }
  if (device.kind === 'SENSOR') {
    return { tone: 'off', icon: deviceIcon(device), text: sensorText(readings) || name }
  }
  if (!isOn(device)) return { tone: 'off', icon: deviceIcon(device), text: `${name} off` }

  let detail = ''
  if (device.kind === 'LIGHT' && typeof readings.brightness === 'number') detail = ` ${readings.brightness}%`
  if (device.kind === 'CLIMATE' && typeof readings.setpoint === 'number') detail = ` ${readings.setpoint} °C`
  if (device.kind === 'POWER') detail = ` ${formatWatts(device.powerWatts)} W`
  return { tone: 'on', icon: deviceIcon(device), text: `${name}${detail || ' on'}` }
}

// Share of the house load, 0–100, for the room bar.
export function loadShare(watts, houseWatts) {
  if (houseWatts <= 0) return 0
  return Math.min(100, Math.round((watts / houseWatts) * 100))
}

// Open = not resolved yet (acknowledged ones stay open until resolved).
export function openAlerts(alerts) {
  return alerts.filter((a) => !a.resolved)
}

export function countBySeverity(alerts) {
  const counts = { CRITICAL: 0, WARNING: 0, INFO: 0 }
  for (const alert of alerts) counts[alert.severity] += 1
  return counts
}

// What each energy policy does to the devices (from the API contract).
export const POLICY_INFO = {
  COMFORT: { label: 'Comfort', icon: 'sun', summary: 'AC 22 °C · lights uncapped' },
  ECO: { label: 'Eco', icon: 'leaf', summary: 'AC 26 °C · lights capped at 60%' },
  AWAY: { label: 'Away', icon: 'away', summary: 'Everything off except the fridge' },
}

const weekdayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'long' })

// Today vs the same weekday last week, from GET /energy/daily?days=8 (oldest first).
export function energyToday(days) {
  const today = days.at(-1)
  if (!today) return null
  const lastWeek = days.length >= 8 ? days.at(-8) : null
  let comparison = null
  if (lastWeek && lastWeek.kwh > 0) {
    const change = Math.round(((today.kwh - lastWeek.kwh) / lastWeek.kwh) * 100)
    const weekday = weekdayFormat.format(new Date(`${lastWeek.date}T12:00:00`))
    comparison =
      change === 0
        ? `same as last ${weekday}`
        : `${Math.abs(change)}% ${change < 0 ? 'below' : 'above'} last ${weekday}`
  }
  return { kwh: today.kwh, costEgp: today.costEgp, comparison }
}

// Can this guest control the device? Mirrors the backend Proxy's room/device rules
// (the day and time window is checked by the backend; the banner shows it).
export function guestCanControl(permissions, device) {
  if (!permissions || device.kind === 'SENSOR') return false
  if (!permissions.roomIds.includes(device.roomId)) return false
  return permissions.deviceIds.length === 0 || permissions.deviceIds.includes(device.id)
}

const DAY_LABEL = {
  MONDAY: 'Mon',
  TUESDAY: 'Tue',
  WEDNESDAY: 'Wed',
  THURSDAY: 'Thu',
  FRIDAY: 'Fri',
  SATURDAY: 'Sat',
  SUNDAY: 'Sun',
}

// "every day · 07:00–23:59"
export function guestSchedule(permissions) {
  const days = permissions.days.length
    ? permissions.days.map((d) => DAY_LABEL[d] ?? d).join(', ')
    : 'every day'
  const hours =
    permissions.from && permissions.to
      ? `${permissions.from.slice(0, 5)}–${permissions.to.slice(0, 5)}`
      : 'all day'
  return `${days} · ${hours}`
}
