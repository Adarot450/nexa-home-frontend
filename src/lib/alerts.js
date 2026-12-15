import { formatTime } from './dashboard.js'
import { formatChangedAt } from './devices.js'

// Pure helpers for the Alerts center (`/alerts`) and the notifications popover. No React, no requests.

export const SEVERITY_FILTERS = [
  { value: 'ALL', label: 'All' },
  { value: 'CRITICAL', label: 'Critical' },
  { value: 'WARNING', label: 'Warning' },
  { value: 'INFO', label: 'Info' },
]

// Open = not resolved yet (acknowledged ones stay open until resolved), as on the dashboard.
export function filterAlerts(alerts, { severity, openOnly }) {
  return alerts.filter(
    (alert) => (severity === 'ALL' || alert.severity === severity) && (!openOnly || !alert.resolved),
  )
}

// Counts for the header line: open alerts, and those escalated with nobody acknowledging them.
export function alertCounts(alerts) {
  const open = alerts.filter((a) => !a.resolved)
  return {
    open: open.length,
    escalated: open.filter((a) => a.escalated && !a.acknowledged).length,
  }
}

const SEVERITY_ICON = { CRITICAL: 'critical', WARNING: 'alert', INFO: 'info' }

// Open alerts show their severity's icon. A closed one shows what it was about, read from the
// backend's message wording (AlertService / ThresholdAlertObserver), in a grey tile.
export function alertIcon(alert) {
  if (!alert.resolved) return SEVERITY_ICON[alert.severity]
  if (/ is unreachable$/.test(alert.message)) return 'wifi-off'
  if (/ battery is low /.test(alert.message)) return 'battery'
  if (/ is using \d+ W$/.test(alert.message)) return 'zap'
  if (/ is back to normal$/.test(alert.message)) return 'check'
  return SEVERITY_ICON[alert.severity]
}

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

// "21:41:52" today, else "Yesterday 00:58" / "Sun 13 Dec, 10:38".
export function formatAlertTime(iso, now) {
  return startOfDay(new Date(iso)) === startOfDay(now) ? formatTime(iso) : formatChangedAt(iso, now)
}

// device id → "Bedroom · Floor 2", from the floors tree.
export function deviceLocations(floors) {
  const map = new Map()
  for (const floor of floors) {
    for (const room of floor.rooms) {
      for (const device of room.devices) map.set(device.id, `${room.name} · ${floor.name}`)
    }
  }
  return map
}
