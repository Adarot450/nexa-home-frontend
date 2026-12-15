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

// A room's group tree: [{ group, devices, subgroups }], each subgroup the same shape. `devices` are
// the group's own, without its subgroups'. A group whose parent is missing sits at the top level,
// as in the backend's Composite tree.
export function roomGroups(room) {
  const devicesById = new Map(room.devices.map((d) => [d.id, d]))
  const groupIds = new Set(room.groups.map((g) => g.id))
  const byParent = Map.groupBy(room.groups, (g) => (groupIds.has(g.parentGroupId) ? g.parentGroupId : null))
  const toNode = (group) => ({
    group,
    devices: group.deviceIds.map((id) => devicesById.get(id)).filter(Boolean),
    subgroups: (byParent.get(group.id) ?? []).map(toNode),
  })
  return (byParent.get(null) ?? []).map(toNode)
}

// The groups `group` can move into: every other group of its room except the ones inside it
// (the backend refuses a cycle).
export function parentOptions(room, group) {
  const inside = new Set([group.id])
  // A Set visits ids added while looping, so this walks down every level.
  for (const id of inside) {
    for (const child of room.groups) if (child.parentGroupId === id) inside.add(child.id)
  }
  return room.groups.filter((g) => !inside.has(g.id))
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
