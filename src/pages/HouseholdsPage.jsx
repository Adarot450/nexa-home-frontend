import { useState } from 'react'
import { Link, useNavigate, useOutletContext, useRevalidator, useRouteLoaderData } from 'react-router'
import CreateHouseholdForm from '../components/households/CreateHouseholdForm.jsx'
import HouseholdCard from '../components/households/HouseholdCard.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import { TEXT_LINK } from '../components/ui/styles.js'
import { useLiveEvents } from '../hooks/useHomeFeed.js'
import { useHouseholdsOverview } from '../hooks/useHouseholdsOverview.js'
import { getToken } from '../lib/auth.js'
import { addFloor } from '../lib/home.js'
import { createHousehold } from '../lib/household.js'

// Your households (`/households`, design: Household switcher + create): every household the
// user belongs to, with their role, size, live draw and what needs attention. Picking one makes
// it current and opens the dashboard. Anyone can create a household (they become its owner).
// Joining one has no flow of its own: an owner adds you by email (the backend has no invites).

export default function HouseholdsPage() {
  const { households } = useRouteLoaderData('root')
  const { household: current, feed, selectHousehold } = useOutletContext()
  const navigate = useNavigate()
  const revalidator = useRevalidator()
  const { data, loading, reload } = useHouseholdsOverview(households.map((h) => h.id).join(','))
  const [floorFailure, setFloorFailure] = useState(null)

  // Only the current household is live. Readings (every few seconds) aren't worth a refetch;
  // a status change, a new alert or a reconnect is.
  useLiveEvents(feed, (event) => {
    if (event.type === 'device' || event.type === 'alert' || event.type === 'reconnected') reload()
  })

  function open(householdId) {
    selectHousehold(householdId)
    navigate('/')
  }

  async function handleCreate({ name, firstFloor }) {
    const token = getToken()
    const created = await createHousehold(token, name)
    selectHousehold(created.id)
    setFloorFailure(null)
    if (firstFloor) {
      try {
        await addFloor(token, created.id, firstFloor)
      } catch (err) {
        // The household exists, so the form mustn't offer to create it again: stay here, say
        // what's missing, and show the new household in the list (from /me).
        console.error(`Adding first floor "${firstFloor}" to new household ${created.id} failed`, err)
        setFloorFailure({ name: created.name, message: err.message })
        revalidator.revalidate()
        return
      }
    }
    // Leaving the page re-runs the root loader, so /me (top bar, sidebar) includes it.
    navigate('/')
  }

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">
          {households.length > 0 ? 'Your households' : 'Create your first household'}
        </h1>
        <p className="text-muted">
          {households.length > 0
            ? 'You can have a different role in each one.'
            : 'Or ask an owner to add you to theirs by your email. It shows up here once they have.'}
        </p>
      </div>

      {floorFailure && (
        <FormAlert>
          {floorFailure.name} was created, but its first floor couldn’t be added: {floorFailure.message}{' '}
          <Link to="/rooms" className={TEXT_LINK} onClick={() => setFloorFailure(null)}>
            Add it in Rooms
          </Link>
        </FormAlert>
      )}

      {households.length > 0 && (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 wide:grid-cols-3" aria-busy={loading}>
          {households.map((household) => (
            <li key={household.id} className="flex [&>button]:flex-auto">
              <HouseholdCard
                household={household}
                entry={data?.[household.id]}
                isCurrent={household.id === current?.id}
                onSelect={open}
              />
            </li>
          ))}
        </ul>
      )}

      <CreateHouseholdForm onCreate={handleCreate} />
    </>
  )
}
