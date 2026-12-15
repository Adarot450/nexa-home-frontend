// Pure functions that merge live pushes into data loaded over REST. No React.
// Room and floor watts are the sum of their devices' watts, as the backend computes them.

const sumWatts = (devices) => devices.reduce((sum, d) => sum + d.powerWatts, 0)

function mapDevice(floors, deviceId, update) {
  let found = false
  const next = floors.map((floor) => {
    let floorChanged = false
    const rooms = floor.rooms.map((room) => {
      if (!room.devices.some((d) => d.id === deviceId)) return room
      found = true
      floorChanged = true
      const devices = room.devices.map((d) => (d.id === deviceId ? update(d) : d))
      return { ...room, devices, totalWatts: sumWatts(devices) }
    })
    if (!floorChanged) return floor
    return { ...floor, rooms, totalWatts: rooms.reduce((sum, r) => sum + r.totalWatts, 0) }
  })
  return { floors: next, found }
}

// A pushed DeviceDto replaces ours. `found: false` means a device we haven't loaded
// (just added, or moved to another room): refetch the floors.
export function applyDevice(floors, device) {
  const { floors: next, found } = mapDevice(floors, device.id, (current) =>
    current.roomId === device.roomId ? device : current,
  )
  const sameRoom = floors.some((f) =>
    f.rooms.some((r) => r.id === device.roomId && r.devices.some((d) => d.id === device.id)),
  )
  return { floors: next, found: found && sameRoom }
}

// A sensor reading updates one value. Motion comes as 1/0; power also sets powerWatts.
export function applyReading(floors, { deviceId, metric, value }) {
  return mapDevice(floors, deviceId, (device) => {
    const readings = { ...device.readings, [metric]: metric === 'motion' ? value === 1 : value }
    return metric === 'powerW' ? { ...device, readings, powerWatts: value } : { ...device, readings }
  }).floors
}

// Insert or replace an alert, keeping the list newest first.
export function upsertAlert(alerts, alert) {
  const rest = alerts.filter((a) => a.id !== alert.id)
  return [alert, ...rest].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
}
