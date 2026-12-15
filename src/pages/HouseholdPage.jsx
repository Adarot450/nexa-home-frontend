import { useCallback, useState } from 'react'
import { Link, useNavigate, useOutletContext, useRevalidator, useRouteLoaderData } from 'react-router'
import DangerZone from '../components/household/DangerZone.jsx'
import GeneralCard from '../components/household/GeneralCard.jsx'
import GuestPermissionsCard from '../components/household/GuestPermissionsCard.jsx'
import MembersCard from '../components/household/MembersCard.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass } from '../components/ui/styles.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useHouseholdSettingsData } from '../hooks/useHouseholdSettingsData.js'
import { useLiveEvents } from '../hooks/useHomeFeed.js'
import { getToken } from '../lib/auth.js'
import {
  addMember,
  changeMemberRole,
  deleteHousehold,
  removeMember,
  renameHousehold,
  setGuestPermissions,
} from '../lib/household.js'
import { allRooms, permissionsKey } from '../lib/members.js'

// Household settings (`/household`) for the current household (design: Household settings &
// members): members and roles, invites, a guest's permissions, the name, and Delete.
// Owners change everything; members see it read-only; guests get a short message (the
// sidebar hides the page from them).

function Message({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
      <h1 className="text-base font-semibold">{title}</h1>
      {children}
    </div>
  )
}

export default function HouseholdPage() {
  const { household, feed } = useOutletContext()
  const { user } = useRouteLoaderData('root')
  const navigate = useNavigate()
  const revalidator = useRevalidator()
  const role = household?.myRole
  const isOwner = role === 'OWNER'
  const { data, error, loading, reload } = useHouseholdSettingsData(household?.id, role)
  const [selectedGuestId, setSelectedGuestId] = useState(null)
  const [roleError, setRoleError] = useState(null)

  // Names, roles and member counts also live in /auth/me (top bar, sidebar), so refresh both.
  const refresh = useCallback(() => {
    reload()
    revalidator.revalidate()
  }, [reload, revalidator])
  const { run, busy, failure, dismiss } = useHomeAction(refresh)

  // Rooms and devices feed the guest permissions; a device push may add, move or remove one.
  useLiveEvents(feed, (event) => {
    if (event.type === 'device' || event.type === 'reconnected') reload()
  })

  if (!household) {
    return (
      <Message title="You’re not in a household yet">
        <p className="text-muted">Create one, or ask an owner to invite you.</p>
        <Link to="/households" className={buttonClass()}>
          Create or join a household
        </Link>
      </Message>
    )
  }
  if (role === 'GUEST') {
    return (
      <Message title="Household settings are for owners and members">
        <p className="text-muted">Guests control their own devices from the dashboard.</p>
        <Link to="/" className={buttonClass()}>
          Go to the dashboard
        </Link>
      </Message>
    )
  }
  if (loading) {
    return (
      <p className="text-muted" aria-busy="true">
        Loading household…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load the household.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  const { detail } = data
  const rooms = allRooms(data.floors)
  const deviceCount = rooms.reduce((n, r) => n + r.devices.length, 0)
  const guests = detail.members.filter((m) => m.role === 'GUEST')
  const guest = guests.find((g) => g.userId === selectedGuestId) ?? guests[0]
  const token = getToken()

  // Role changes and removals: LAST_OWNER shows above the members table, as in the design;
  // anything else is a toast. Leaving or demoting yourself is picked up from /me by refresh().
  // `leaving`: removing yourself, so this household is gone from your list afterwards.
  function memberAction(member, action, leaving = false) {
    setRoleError(null)
    run(async () => {
      try {
        await action()
        if (leaving) navigate('/')
      } catch (err) {
        if (err.code !== 'LAST_OWNER') throw err
        setRoleError({ userId: member.userId, code: err.code, message: err.message })
      }
    })
  }

  function handleRemove(member) {
    memberAction(member, () => removeMember(token, household.id, member.userId), member.userId === user.id)
  }

  async function handleInvite(email, newRole) {
    const member = await addMember(token, household.id, email, newRole)
    if (member.role === 'GUEST') setSelectedGuestId(member.userId)
    refresh()
  }

  async function handleRename(name) {
    await renameHousehold(token, household.id, name)
    refresh()
  }

  async function handleSavePermissions(body) {
    await setGuestPermissions(token, household.id, guest.userId, body)
    reload()
  }

  function handleDelete() {
    run(async () => {
      await deleteHousehold(token, household.id)
      navigate('/')
    })
  }

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}

      <div className="flex flex-col gap-1.5">
        <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">Household</h1>
        <p className="text-muted">
          Settings and members for {detail.name} · {isOwner ? 'owners only' : 'only owners can change these'}
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-5 wide:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          <MembersCard
            members={detail.members}
            rooms={rooms}
            meId={user.id}
            canEdit={isOwner}
            busy={busy}
            selectedGuestId={isOwner ? guest?.userId : null}
            roleError={roleError}
            onSelectGuest={setSelectedGuestId}
            onRoleChange={(member, newRole) =>
              memberAction(member, () => changeMemberRole(token, household.id, member.userId, newRole))
            }
            onRemove={handleRemove}
            onInvite={handleInvite}
          />
          {isOwner && guest && (
            <GuestPermissionsCard
              key={permissionsKey(guest)}
              guest={guest}
              rooms={rooms}
              busy={busy}
              onSave={handleSavePermissions}
            />
          )}
        </div>

        <div className="flex flex-col gap-5">
          <GeneralCard key={detail.name} name={detail.name} canEdit={isOwner} onRename={handleRename} />
          {isOwner && <DangerZone name={detail.name} deviceCount={deviceCount} busy={busy} onDelete={handleDelete} />}
        </div>
      </div>

      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
