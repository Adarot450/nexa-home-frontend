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

// A room's groups as a tree: [{ group, devices, children: [...] }], top-level groups first.
// A group whose parent is missing is shown at the top level rather than lost.
export function groupTree(room) {
  const byId = new Map(room.devices.map((d) => [d.id, d]))
  const ids = new Set(room.groups.map((g) => g.id))
  const build = (parentId) =>
    room.groups
      .filter((g) => (parentId ? g.parentId === parentId : !g.parentId || !ids.has(g.parentId)))
      .map((group) => ({
        group,
        devices: group.deviceIds.map((id) => byId.get(id)).filter(Boolean),
        children: build(group.id),
      }))
  return build(null)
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
