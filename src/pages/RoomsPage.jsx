import { useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import FloorTree from '../components/rooms/FloorTree.jsx'
import RoomGroups from '../components/rooms/RoomGroups.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Icon from '../components/ui/Icon.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass } from '../components/ui/styles.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useLiveFloors } from '../hooks/useLiveFloors.js'
import { useRoomsData } from '../hooks/useRoomsData.js'
import { getToken } from '../lib/auth.js'
import { plural } from '../lib/devices.js'
import * as homeApi from '../lib/home.js'
import { selectedRoom, topologyCounts } from '../lib/rooms.js'

// Rooms & groups (`/rooms`) for the current household (design: Rooms & groups).
// Left: floors and their rooms with live watts. Right: the picked room's device groups.
// Owners and members add, rename and delete floors, rooms and groups (groups can hold subgroups), and
// add devices to or take them out of groups; guests see the same tree read-only.

function Summary({ floors }) {
  const counts = topologyCounts(floors)
  return (
    <p className="text-muted">
      {plural(counts.floors, 'floor')} · {plural(counts.rooms, 'room')} · {plural(counts.groups, 'group')}
    </p>
  )
}

export default function RoomsPage() {
  const { household, feed } = useOutletContext()
  const role = household?.myRole
  const { data, error, loading, reload, patch } = useRoomsData(household?.id, role)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  const [roomId, setRoomId] = useState(null)
  // null, { type: 'floor' } or { type: 'room', floorId }: the open add form in the floors card.
  const [adding, setAdding] = useState(null)
  // The room whose New group form is open.
  const [groupFormRoomId, setGroupFormRoomId] = useState(null)

  useLiveFloors(feed, data, reload, patch)

  if (!household) {
    return (
      <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
        <h1 className="text-base font-semibold">You’re not in a household yet</h1>
        <p className="text-muted">Rooms belong to a household. Create one, or ask an owner to invite you.</p>
        <Link to="/households" className={buttonClass()}>
          Create or join a household
        </Link>
      </div>
    )
  }
  if (loading) {
    return (
      <p className="text-muted" aria-busy="true">
        Loading rooms…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load the rooms.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  const token = getToken()
  const canEdit = role !== 'GUEST'
  const current = selectedRoom(data.floors, roomId)

  async function createFloor(name) {
    await homeApi.addFloor(token, household.id, name)
    setAdding(null)
    reload()
  }

  async function createRoom(floorId, name) {
    const room = await homeApi.addRoom(token, household.id, floorId, name)
    setAdding(null)
    setRoomId(room.id)
    reload()
  }

  // `parent` is the group to put it in, or null for a group directly in the room.
  async function createGroup(body, parent = null) {
    await homeApi.addGroup(token, household.id, current.room.id, { ...body, parentGroupId: parent?.id ?? null })
    if (!parent) setGroupFormRoomId(null)
    reload()
  }

  // A group needs at least one device, so taking out its last one deletes the group
  // (its subgroups move up to the room).
  function removeFromGroup(group, device) {
    const deviceIds = group.deviceIds.filter((id) => id !== device.id)
    run(() =>
      deviceIds.length === 0
        ? homeApi.deleteGroup(token, household.id, group.id)
        : homeApi.updateGroup(token, household.id, group, { deviceIds }),
    )
  }

  // Adds ungrouped devices of the room to the group.
  async function addToGroup(group, deviceIds) {
    await homeApi.updateGroup(token, household.id, group, { deviceIds: [...group.deviceIds, ...deviceIds] })
    reload()
  }

  // Renames reject on failure, so the inline form shows the error.
  async function renameFloor(floor, name) {
    await homeApi.renameFloor(token, household.id, floor.id, name)
    reload()
  }

  async function renameRoom(room, name) {
    await homeApi.renameRoom(token, household.id, room.id, name)
    reload()
  }

  async function renameGroup(group, name) {
    await homeApi.updateGroup(token, household.id, group, { name })
    reload()
  }

  // Into another group of the room, or to the room's top level (parentGroupId null).
  async function moveGroup(group, parentGroupId) {
    await homeApi.updateGroup(token, household.id, group, { parentGroupId })
    reload()
  }

  // The backend only deletes an empty floor (FLOOR_NOT_EMPTY) or a room without devices
  // (ROOM_NOT_EMPTY); the buttons are disabled otherwise, and a refusal shows as a toast.
  const deleteGroup = (group) => run(() => homeApi.deleteGroup(token, household.id, group.id))
  const deleteRoom = (room) => run(() => homeApi.deleteRoom(token, household.id, room.id))
  const deleteFloor = (floor) => run(() => homeApi.deleteFloor(token, household.id, floor.id))

  // "Add room" in the header adds to the picked room's floor, else the first floor.
  const addRoomFloorId = current?.floor.id ?? data.floors[0]?.id

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">Rooms &amp; groups</h1>
          <Summary floors={data.floors} />
        </div>
        {canEdit && (
          <div className="flex flex-wrap gap-2.5">
            <button type="button" className={buttonClass()} onClick={() => setAdding({ type: 'floor' })}>
              <Icon name="layers" size={16} />
              Add floor
            </button>
            {addRoomFloorId && (
              <button
                type="button"
                className={buttonClass({ variant: 'primary' })}
                onClick={() => setAdding({ type: 'room', floorId: addRoomFloorId })}
              >
                <Icon name="plus" size={16} />
                Add room
              </button>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 wide:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <FloorTree
          floors={data.floors}
          selectedRoomId={current?.room.id}
          canEdit={canEdit}
          busy={busy}
          adding={adding}
          onSelect={setRoomId}
          onAdd={setAdding}
          onCancel={() => setAdding(null)}
          onCreateRoom={createRoom}
          onCreateFloor={createFloor}
          onRenameFloor={renameFloor}
          onDeleteFloor={deleteFloor}
        />
        {current ? (
          <RoomGroups
            key={current.room.id}
            room={current.room}
            floor={current.floor}
            canEdit={canEdit}
            busy={busy}
            creating={groupFormRoomId === current.room.id}
            onNewGroup={() => setGroupFormRoomId(current.room.id)}
            onCancel={() => setGroupFormRoomId(null)}
            onCreateGroup={createGroup}
            onRemove={removeFromGroup}
            onRenameRoom={renameRoom}
            onRenameGroup={renameGroup}
            onMoveGroup={moveGroup}
            onAddDevices={addToGroup}
            onDeleteGroup={deleteGroup}
            onDeleteRoom={deleteRoom}
          />
        ) : (
          <p className="text-muted">
            {data.floors.length === 0
              ? canEdit
                ? 'Add a floor, then rooms on it, to start organising devices.'
                : 'This household has no floors yet.'
              : canEdit
                ? 'Add a room to a floor to group its devices.'
                : 'This household has no rooms yet.'}
          </p>
        )}
      </div>

      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
