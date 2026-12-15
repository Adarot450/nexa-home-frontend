// Pure helpers for Your households (`/households`): what each household's card shows.
// No React, no requests.

// Counts and live draw from a household's device tree (`/floors`) and alerts.
// `critical` = open (unresolved) CRITICAL alerts.
export function householdOverview(floors, alerts) {
  const rooms = floors.flatMap((floor) => floor.rooms)
  const devices = rooms.flatMap((room) => room.devices)
  const countStatus = (status) => devices.filter((device) => device.status === status).length
  return {
    floors: floors.length,
    rooms: rooms.length,
    devices: devices.length,
    watts: floors.reduce((sum, floor) => sum + floor.totalWatts, 0),
    critical: alerts.filter((alert) => alert.severity === 'CRITICAL' && !alert.resolved).length,
    faults: countStatus('FAULT'),
    offline: countStatus('OFFLINE'),
  }
}

// The one thing that most needs attention, for the card's badge: open critical alerts, then
// faults, then offline devices. Null when all is well.
export function attentionBadge(overview) {
  if (overview.critical > 0) return { kind: 'CRITICAL', count: overview.critical }
  if (overview.faults > 0) return { kind: 'FAULT', count: overview.faults }
  if (overview.offline > 0) return { kind: 'OFFLINE', count: overview.offline }
  return null
}
