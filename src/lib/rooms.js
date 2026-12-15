// Pure helpers for the Rooms & groups page. No React.

// The room with this id, with its floor, or null.
export function findRoom(floors, roomId) {
  for (const floor of floors) {
    const room = floor.rooms.find((r) => r.id === roomId)
    if (room) return { room, floor }
  }
  return null
}

// The room the page shows: the picked one if it still exists, else the first room.
export function selectedRoom(floors, roomId) {
  const picked = roomId ? findRoom(floors, roomId) : null
  if (picked) return picked
  const floor = floors.find((f) => f.rooms.length > 0)
  return floor ? { room: floor.rooms[0], floor } : null
}

// A room's groups with their devices: [{ group, devices }]. Groups don't nest.
export function roomGroups(room) {
  const byId = new Map(room.devices.map((d) => [d.id, d]))
  return room.groups.map((group) => ({
    group,
    devices: group.deviceIds.map((id) => byId.get(id)).filter(Boolean),
  }))
}

// Devices in the room that are in no group (the only ones a new group can take).
export function ungroupedDevices(room) {
  const grouped = new Set(room.groups.flatMap((g) => g.deviceIds))
  return room.devices.filter((d) => !grouped.has(d.id))
}

export function topologyCounts(floors) {
  const rooms = floors.flatMap((f) => f.rooms)
  return {
    floors: floors.length,
    rooms: rooms.length,
    groups: rooms.reduce((sum, r) => sum + r.groups.length, 0),
  }
}
