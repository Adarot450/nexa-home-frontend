import { allDevices, POLICY_INFO } from './dashboard.js'

// Pure helpers for the Energy page: policy cards, the compare figures, the live top consumers
// and the daily consumption chart.

// What switching to each policy does, from the API contract (PUT /energy/policy).
const POLICY_EFFECTS = {
  COMFORT: ['Air conditioners set to 22 °C', 'Lights stay as you set them', 'Nothing turned on or off'],
  ECO: ['Air conditioners set to 26 °C', 'Lights above 60% dimmed to 60%', 'Plugs untouched'],
  AWAY: ['Every light, AC and plug off', 'The fridge plug stays on'],
}

const sentenceCase = (name) => name.charAt(0) + name.slice(1).toLowerCase()

export function policyInfo(name) {
  return {
    label: POLICY_INFO[name]?.label ?? sentenceCase(name),
    icon: POLICY_INFO[name]?.icon ?? 'zap',
    effects: POLICY_EFFECTS[name] ?? [],
  }
}

// Mirrors the backend's AwayPolicy: lights, ACs and plugs that are on (status ONLINE) are
// switched off, except a plug whose name contains "fridge".
const isFridge = (device) => device.kind === 'POWER' && device.name.toLowerCase().includes('fridge')

export function awayTurnsOffCount(floors) {
  return allDevices(floors).filter((d) => d.status === 'ONLINE' && d.kind !== 'SENSOR' && !isFridge(d)).length
}

// Devices the estimates leave out: the backend counts only working ones (ONLINE or OFF).
// Sensors are never counted, so they aren't listed.
export function uncountedCount(floors) {
  return allDevices(floors).filter((d) => d.kind !== 'SENSOR' && (d.status === 'FAULT' || d.status === 'OFFLINE'))
    .length
}

// The share of COMFORT's estimated day a policy saves, in whole percent (null for none).
export function savingsPercent(compare, policy) {
  const baseline = compare.find((c) => c.policy === 'COMFORT')
  const row = compare.find((c) => c.policy === policy)
  if (!baseline || !row || baseline.dailyKwh <= 0 || row.savedKwh <= 0) return null
  return Math.round((row.savedKwh / baseline.dailyKwh) * 100)
}

// The design's order (cheapest last); names the page doesn't know go at the end.
const POLICY_ORDER = ['COMFORT', 'ECO', 'AWAY']
const rank = (name) => (POLICY_ORDER.includes(name) ? POLICY_ORDER.indexOf(name) : POLICY_ORDER.length)
export const sortPolicies = (names) => [...names].sort((a, b) => rank(a) - rank(b))

// kWh with two decimals below 10 (a small home's day is often under 1 kWh), else one.
export const formatKwh = (kwh) => kwh.toFixed(Math.abs(kwh) < 10 ? 2 : 1)

// The devices drawing the most right now, highest first (as GET /energy/top-consumers, but from
// the live device tree so it updates with every reading push).
export function topConsumers(floors, count = 5) {
  const totalWatts = floors.reduce((sum, floor) => sum + floor.totalWatts, 0)
  const consumers = allDevices(floors)
    .filter((d) => d.powerWatts > 0)
    .sort((a, b) => b.powerWatts - a.powerWatts)
    .slice(0, count)
  const shownWatts = consumers.reduce((sum, d) => sum + d.powerWatts, 0)
  return { totalWatts, consumers, shownWatts }
}

export const UNITS = [
  { value: 'kwh', label: 'kWh' },
  { value: 'egp', label: 'EGP' },
]

export const DAY_RANGES = [
  { value: 7, label: '7 days' },
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
]

// The most days the page loads (the API's maximum); shorter ranges are cut from it.
export const MAX_DAYS = 90

export const dayValue = (day, unit) => (unit === 'egp' ? day.costEgp : day.kwh)

const toDate = (isoDay) => new Date(`${isoDay}T12:00:00`)
const shortDate = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
const longDate = new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })

export const formatShortDay = (isoDay) => shortDate.format(toDate(isoDay))
export const formatLongDay = (isoDay) => longDate.format(toDate(isoDay))

// Totals for the shown days. The average leaves out today, which isn't over yet.
export function daySummary(days) {
  const kwh = days.reduce((sum, d) => sum + d.kwh, 0)
  const costEgp = days.reduce((sum, d) => sum + d.costEgp, 0)
  const full = days.slice(0, -1)
  const avgKwh = full.length ? full.reduce((sum, d) => sum + d.kwh, 0) / full.length : null
  return { kwh, costEgp, avgKwh }
}

// A round axis maximum above `max`, split into 5 steps of 1, 2, 2.5 or 5 × 10ⁿ.
export function axisTicks(max) {
  const raw = (max > 0 ? max : 5) / 5
  const power = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw)
  return [5, 4, 3, 2, 1, 0].map((i) => +(i * step).toFixed(6))
}

// About five evenly spaced date labels under the chart; the last one is "Today".
export function axisDates(days) {
  if (days.length === 0) return []
  const last = days.length - 1
  const picks = [...new Set([0, 1, 2, 3].map((i) => Math.round((i * last) / 4)))].filter((i) => i < last)
  return [...picks.map((i) => formatShortDay(days[i].date)), 'Today']
}
