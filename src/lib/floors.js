// The house tree the pages use: floors → rooms → { devices, groups }, with live watts at every
// level. Pure functions, no React.

// Room and floor watts are the sum of their devices' watts, as the backend's Composite tree does.
export const sumWatts = (devices) => devices.reduce((sum, device) => sum + device.powerWatts, 0)

// Joins GET /floors (topology: floors → rooms → groups) with GET /devices (every device of the
// home, each with its roomId). Devices keep the backend's order (by room, then name). A device
// whose room isn't in the topology has nowhere to show, so it is left out, as before.
export function buildFloors(topology, devices) {
  const byRoom = Map.groupBy(devices, (device) => device.roomId)
  return topology.map((floor) => {
    const rooms = floor.rooms.map((room) => {
      const roomDevices = byRoom.get(room.id) ?? []
      return { ...room, devices: roomDevices, totalWatts: sumWatts(roomDevices) }
    })
    return { ...floor, rooms, totalWatts: rooms.reduce((sum, room) => sum + room.totalWatts, 0) }
  })
}
