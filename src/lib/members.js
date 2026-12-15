// Pure helpers for Household settings: what each member can do, and a guest's permissions
// as text and as form values.

// Java DayOfWeek names, in the design's order (Sun first), with their short labels.
export const WEEK = [
  { value: 'SUNDAY', label: 'Sun' },
  { value: 'MONDAY', label: 'Mon' },
  { value: 'TUESDAY', label: 'Tue' },
  { value: 'WEDNESDAY', label: 'Wed' },
  { value: 'THURSDAY', label: 'Thu' },
  { value: 'FRIDAY', label: 'Fri' },
  { value: 'SATURDAY', label: 'Sat' },
]

export const ROLE_OPTIONS = [
  { value: 'OWNER', label: 'Owner' },
  { value: 'MEMBER', label: 'Member' },
  { value: 'GUEST', label: 'Guest' },
]

// Every room as { id, name, devices }, in house order.
export function allRooms(floors) {
  return floors.flatMap((floor) => floor.rooms)
}

function joinNames(names) {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
}

function daysText(days) {
  if (days.length === 0 || days.length === 7) return 'every day'
  return WEEK.filter((d) => days.includes(d.value))
    .map((d) => d.label)
    .join(', ')
}

function windowText(from, to) {
  return from && to ? `${from}–${to}` : 'all day'
}

// "Kitchen + Living Room · every day 07:00–23:59" (the members table's Access column).
export function accessLine(member, rooms) {
  if (member.role === 'OWNER') return 'Everything'
  if (member.role === 'MEMBER') return 'All devices, scenes, rules, energy'
  const p = member.permissions
  const names = rooms.filter((r) => p?.roomIds.includes(r.id)).map((r) => r.name)
  if (names.length === 0) return 'No rooms yet'
  return `${names.join(' + ')} · ${daysText(p.days)} ${windowText(p.from, p.to)}`
}

// Plain sentence for the permissions card, from the form values: who can control what, when.
export function permissionsSummary(name, form, rooms) {
  const picked = rooms.filter((r) => form.roomIds.includes(r.id))
  if (picked.length === 0) return `${name} can’t control any device yet. Pick at least one room.`
  const deviceIds = allowedDeviceIds(form, rooms)
  const what =
    deviceIds.length === 0
      ? 'every device'
      : `${deviceIds.length} ${deviceIds.length === 1 ? 'device' : 'devices'}`
  const when = `${daysText(form.days)} ${windowText(form.from, form.to)}`
  return `${name} can control ${what} in ${joinNames(picked.map((r) => r.name))}, ${when}.`
}

// The picked devices that are in a picked room (a device of an unticked room isn't sent).
export function allowedDeviceIds(form, rooms) {
  const inRooms = new Set(
    rooms.filter((r) => form.roomIds.includes(r.id)).flatMap((r) => r.devices.map((d) => d.id)),
  )
  return form.deviceIds.filter((id) => inRooms.has(id))
}

// A guest's permissions as form values ('' = no time set).
export function toPermissionsForm(permissions) {
  return {
    roomIds: permissions?.roomIds ?? [],
    deviceIds: permissions?.deviceIds ?? [],
    days: permissions?.days ?? [],
    from: permissions?.from ?? '',
    to: permissions?.to ?? '',
  }
}

// Form values (checked with guestPermissionsFormSchema) → the PUT body.
export function toPermissionsRequest(form, rooms) {
  return {
    roomIds: form.roomIds,
    deviceIds: allowedDeviceIds(form, rooms),
    days: form.days,
    from: form.from || null,
    to: form.to || null,
  }
}

// A stable key for a guest's saved permissions (the backend returns sets, in any order), so the
// permissions form resets after a save but not after an unrelated refetch.
export function permissionsKey(member) {
  const p = toPermissionsForm(member.permissions)
  return [member.userId, [...p.roomIds].sort(), [...p.deviceIds].sort(), [...p.days].sort(), p.from, p.to].join('|')
}
