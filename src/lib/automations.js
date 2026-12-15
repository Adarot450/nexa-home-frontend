import { formatWatts } from './dashboard.js'
import { SETTING_KEY, isSetOp, stepFromDto } from './scenes.js'

// Pure helpers for Automations (`/automations`) and the rule editor: options, API rule ↔ editor
// form, the When / If / Then phrases and rule-run figures. No React, no requests.

export const OPERATORS = [
  { value: 'GREATER_THAN', label: '>' },
  { value: 'LESS_THAN', label: '<' },
  { value: 'EQUALS', label: '=' },
]
const SYMBOL = { GREATER_THAN: '>', LESS_THAN: '<', EQUALS: '=' }

export const TRIGGER_TYPES = [
  { value: 'SENSOR', label: 'Sensor reading', icon: 'sensor' },
  { value: 'TIME', label: 'Time of day', icon: 'clock' },
  { value: 'DEVICE_EVENT', label: 'Device event', icon: 'devices' },
]

// Java DayOfWeek names, in the design's order (the week starts on Sunday in Egypt).
export const DAYS = [
  { value: 'SUNDAY', label: 'Sun' },
  { value: 'MONDAY', label: 'Mon' },
  { value: 'TUESDAY', label: 'Tue' },
  { value: 'WEDNESDAY', label: 'Wed' },
  { value: 'THURSDAY', label: 'Thu' },
  { value: 'FRIDAY', label: 'Fri' },
  { value: 'SATURDAY', label: 'Sat' },
]

export const STATUSES = ['ONLINE', 'OFF', 'FAULT', 'OFFLINE']

// `single`: adding it twice makes no sense, so the menu offers it once.
export const CONDITION_TYPES = [
  { type: 'STATE', label: 'Device state', hint: 'e.g. Bedroom Lamp brightness > 50', icon: 'devices' },
  { type: 'HEALTHY', label: 'Device healthy', hint: 'not FAULT and not OFFLINE', icon: 'shield' },
  { type: 'TIME_RANGE', label: 'Time range', hint: 'e.g. 20:00 to 07:00', icon: 'clock', single: true },
  { type: 'RECENT_MOTION', label: 'Recent motion', hint: 'motion, or none, in the last N seconds', icon: 'motion' },
  { type: 'TOTAL_POWER', label: 'Total home power', hint: 'e.g. the home draws under 2,500 W', icon: 'zap', single: true },
]
export const conditionType = (type) => CONDITION_TYPES.find((option) => option.type === type)

// Metrics a SensorReading can carry (docs/api.md), and the units devices report.
const SENSOR_METRICS = ['temperature', 'humidity', 'motion', 'battery', 'powerW']
const UNIT = { temperature: '°C', humidity: '%', battery: '%', powerW: 'W', brightness: '%', setpoint: '°C' }
export const unitFor = (metric) => UNIT[metric] ?? ''

// A device's numeric readings, plus the one already picked (an offline device reports none).
export function metricsFor(device, current) {
  const reported = Object.entries(device?.readings ?? {})
    .filter(([, value]) => typeof value === 'number')
    .map(([metric]) => metric)
  const metrics = current && !reported.includes(current) ? [...reported, current] : reported
  return metrics.length > 0 ? metrics : SENSOR_METRICS
}

// Devices for a picker, by room: [{ label, devices }]. `only` keeps one kind (e.g. SENSOR).
export function deviceOptions(floors, only) {
  return floors.flatMap((floor) =>
    floor.rooms
      .map((room) => ({
        label: `${floor.name} · ${room.name}`,
        devices: only ? room.devices.filter((device) => device.kind === only) : room.devices,
      }))
      .filter((group) => group.devices.length > 0),
  )
}

export const homeWatts = (floors) => floors.reduce((sum, floor) => sum + floor.totalWatts, 0)

export function testOperator(operator, actual, expected) {
  if (operator === 'GREATER_THAN') return actual > expected
  if (operator === 'LESS_THAN') return actual < expected
  return actual === expected
}

// Numbers show as typed, without trailing ".0" (26, 26.5, 2,500).
const numberFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
export function formatAmount(value, unit) {
  if (value === null || value === undefined || !Number.isFinite(value)) return '…'
  const text = unit === 'W' ? formatWatts(value) : numberFormat.format(value)
  return unit ? `${text} ${unit}` : text
}

// ---- Editor form ↔ API rule ----

let nextKey = 0
const key = () => `rule-row-${++nextKey}`

const TRIGGER_DEFAULTS = {
  deviceId: '',
  metric: 'temperature',
  operator: 'GREATER_THAN',
  threshold: '',
  time: '',
  days: [],
  status: 'FAULT',
}

// The trigger keeps every type's fields, so switching type and back loses nothing.
// Cooldown 300 s is our default: a sensor trigger would otherwise fire on every reading.
export function emptyRuleForm() {
  return {
    name: '',
    enabled: true,
    cooldown: '300',
    trigger: { type: 'SENSOR', ...TRIGGER_DEFAULTS },
    conditions: [],
    actions: [],
  }
}

const text = (value) => (value === null || value === undefined ? '' : String(value))

export function emptyCondition(type) {
  const base = { key: key(), type }
  if (type === 'STATE') return { ...base, deviceId: '', metric: '', operator: 'GREATER_THAN', value: '' }
  if (type === 'HEALTHY') return { ...base, deviceId: '' }
  if (type === 'TIME_RANGE') return { ...base, fromTime: '', toTime: '' }
  if (type === 'RECENT_MOTION') return { ...base, deviceId: '', expectRecent: true, windowSeconds: '300' }
  return { ...base, operator: 'GREATER_THAN', value: '' }
}

function conditionFromDto(condition) {
  const row = emptyCondition(condition.type)
  for (const field of Object.keys(row)) {
    if (field === 'key' || field === 'type') continue
    const value = condition[field]
    if (value !== null && value !== undefined) row[field] = typeof value === 'number' ? text(value) : value
  }
  return row
}

// API action → a scene editor step ({ deviceId, op, value }), so StepRow can edit it.
function actionFromDto(action) {
  return stepFromDto({
    deviceId: action.deviceId,
    action: action.type === 'SETTING' ? 'SET' : action.type,
    settingKey: action.settingKey ?? null,
    settingValue: text(action.settingValue),
  })
}

export function ruleToForm(rule) {
  const { trigger } = rule
  return {
    name: rule.name,
    enabled: rule.enabled,
    cooldown: text(rule.cooldownSeconds),
    trigger: {
      ...TRIGGER_DEFAULTS,
      type: trigger.type,
      deviceId: trigger.deviceId ?? '',
      metric: trigger.metric ?? TRIGGER_DEFAULTS.metric,
      operator: trigger.operator ?? TRIGGER_DEFAULTS.operator,
      threshold: text(trigger.threshold),
      time: trigger.time ?? '',
      days: trigger.days,
      status: trigger.status ?? TRIGGER_DEFAULTS.status,
    },
    conditions: rule.conditions.map(conditionFromDto),
    actions: rule.actions.map(actionFromDto),
  }
}

function triggerRequest(trigger) {
  if (trigger.type === 'TIME') return { type: 'TIME', time: trigger.time, days: trigger.days }
  if (trigger.type === 'DEVICE_EVENT') return { type: 'DEVICE_EVENT', deviceId: trigger.deviceId, status: trigger.status }
  const { deviceId, metric, operator, threshold } = trigger
  return { type: 'SENSOR', deviceId, metric, operator, threshold }
}

function actionRequest(step) {
  if (!isSetOp(step.op)) return { type: step.op, deviceId: step.deviceId }
  return { type: 'SETTING', deviceId: step.deviceId, settingKey: SETTING_KEY[step.op], settingValue: step.value }
}

// Parsed form (ruleFormSchema) → RuleRequest body. Conditions are already in the API's shape.
export function toRuleRequest(form) {
  return {
    name: form.name,
    enabled: form.enabled,
    cooldownSeconds: form.cooldown,
    trigger: triggerRequest(form.trigger),
    conditions: form.conditions.map(({ key: _key, ...condition }) => condition),
    actions: form.actions.map(actionRequest),
  }
}

// The form as an API-shaped rule without validating it, for the "In plain words" preview.
// Numbers that don't parse become null and show as "…".
export function draftRule(form) {
  const number = (value) => (String(value).trim() === '' ? null : Number(String(value).replace(/,/g, '')))
  const withNumbers = (row) =>
    Object.fromEntries(
      Object.entries(row).map(([field, value]) => [field, ['value', 'windowSeconds'].includes(field) ? number(value) : value]),
    )
  return {
    trigger: { ...form.trigger, threshold: number(form.trigger.threshold) },
    conditions: form.conditions.map(withNumbers),
    actions: form.actions.map(actionRequest),
  }
}

// What the form holds, without React keys, to tell whether there are unsaved changes.
export function ruleSnapshot(form) {
  const strip = (rows) => rows.map(({ key: _key, ...row }) => row)
  return JSON.stringify({ ...form, conditions: strip(form.conditions), actions: strip(form.actions) })
}

// Why an action would fail if the rule fired now, or null. Same rules as a scene step:
// a FAULT device can only be turned off; an OFFLINE one can't be reached at all.
export function actionWarning(device, op) {
  if (!device) return 'This device no longer exists. Remove the action to save.'
  if (device.status === 'OFFLINE') return 'Offline now. This action would fail if the rule fired.'
  if (device.status === 'FAULT' && op !== 'OFF') return 'In FAULT now. This action would fail if the rule fired.'
  return null
}

// ---- When / If / Then phrases (list rows and the editor's plain-words preview) ----

const deviceName = (devices, id) => (id ? (devices.get(id)?.name ?? 'Removed device') : 'a device')
const dayLabel = (value) => DAYS.find((day) => day.value === value)?.label ?? value

function daysText(days) {
  if (days.length === 0 || days.length === 7) return 'every day'
  return DAYS.filter((day) => days.includes(day.value)).map((day) => dayLabel(day.value)).join(', ')
}

export function triggerText(trigger, devices) {
  if (trigger.type === 'TIME') return `Time ${trigger.time || '…'} · ${daysText(trigger.days)}`
  if (trigger.type === 'DEVICE_EVENT') return `${deviceName(devices, trigger.deviceId)} changes to ${trigger.status}`
  const { metric, operator, threshold } = trigger
  return `${deviceName(devices, trigger.deviceId)} · ${metric} ${SYMBOL[operator]} ${formatAmount(threshold, unitFor(metric))}`
}

export function conditionText(condition, devices) {
  const name = deviceName(devices, condition.deviceId)
  switch (condition.type) {
    case 'STATE':
      return `${name} ${condition.metric || '…'} ${SYMBOL[condition.operator]} ${formatAmount(condition.value, unitFor(condition.metric))}`
    case 'HEALTHY':
      return `${name} is healthy`
    case 'TIME_RANGE':
      return `${condition.fromTime || '…'}–${condition.toTime || '…'}`
    case 'RECENT_MOTION':
      return condition.expectRecent
        ? `motion at ${name} in the last ${formatAmount(condition.windowSeconds, 's')}`
        : `no motion at ${name} for ${formatAmount(condition.windowSeconds, 's')}`
    default:
      return `home power ${SYMBOL[condition.operator]} ${formatAmount(condition.value, 'W')}`
  }
}

export function actionText(action, devices) {
  const name = deviceName(devices, action.deviceId)
  if (action.type !== 'SETTING') return `${name} ${action.type.toLowerCase()}`
  return `${name} ${action.settingKey} ${formatAmount(action.settingValue, unitFor(action.settingKey))}`
}

// More than three actions are counted instead of listed.
export function actionsText(actions, devices) {
  if (actions.length > 3) return `${actions.length} actions`
  return actions.map((action) => actionText(action, devices)).join(' · ')
}

// ---- Rule runs ----

export const RESULT_FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'FAILED', label: 'Failed' },
]

// Runs are newest first, so the first one per rule is its latest.
export function latestRunByRule(runs) {
  const latest = new Map()
  for (const run of runs) if (!latest.has(run.ruleId)) latest.set(run.ruleId, run)
  return latest
}

export function runsToday(runs, now) {
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return runs.filter((run) => new Date(run.firedAt) >= midnight).length
}

// "Failed" shows runs where any action failed (FAILED or PARTIAL).
export function filterRuns(runs, { ruleId, result }) {
  return runs.filter(
    (run) => (ruleId === 'ALL' || run.ruleId === ruleId) && (result === 'ALL' || run.result !== 'SUCCESS'),
  )
}

// The backend's details ("turn on X; FAILED: set setpoint to 24.0 on Y (reason)") as lines.
export function runDetails(details) {
  if (!details) return []
  return details.split('; ').map((part) =>
    part.startsWith('FAILED: ') ? { failed: true, text: part.slice(8) } : { failed: false, text: part },
  )
}

export function cooldownText(seconds) {
  return seconds > 0 ? `cooldown ${formatAmount(seconds, 's')}` : 'no cooldown'
}

// "Won't fire again for 15 min after a run."
export function cooldownHint(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return 'Fires every time the trigger matches.'
  const span = seconds % 60 === 0 ? `${seconds / 60} min` : `${formatAmount(seconds, 's')}`
  return `Won’t fire again for ${span} after a run.`
}
