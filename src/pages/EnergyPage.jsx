import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import CompareCard from '../components/energy/CompareCard.jsx'
import DailyChart from '../components/energy/DailyChart.jsx'
import PolicyCards from '../components/energy/PolicyCards.jsx'
import TopConsumers from '../components/energy/TopConsumers.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Icon from '../components/ui/Icon.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass } from '../components/ui/styles.js'
import { useEnergyData } from '../hooks/useEnergyData.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useLiveEvents } from '../hooks/useHomeFeed.js'
import { getToken } from '../lib/auth.js'
import { awayTurnsOffCount, topConsumers, uncountedCount } from '../lib/energy.js'
import { setEnergyPolicy } from '../lib/home.js'
import { applyReading } from '../lib/liveUpdates.js'

// Energy (`/energy`) for the current household (design: Energy): the policy cards, the policy
// comparison, the live top consumers and daily consumption. Owners and members only (every
// /energy endpoint is 403 for guests, and the sidebar hides the page from them).

function Message({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
      <h1 className="text-base font-semibold">{title}</h1>
      {children}
    </div>
  )
}

export default function EnergyPage() {
  const { household, feed, liveStatus } = useOutletContext()
  const role = household?.myRole
  const { data, error, loading, reload, patch } = useEnergyData(household?.id, role)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  const [unit, setUnit] = useState('kwh')
  const [range, setRange] = useState(30)
  const floors = data?.floors
  const top = useMemo(() => (floors ? topConsumers(floors) : null), [floors])

  // Readings update the device tree (top consumers) in place. A device push can mean a policy
  // switch by someone else, and changes which devices count in the estimates, so it refetches.
  useLiveEvents(feed, (event) => {
    if (event.type === 'reading') patch((d) => ({ ...d, floors: applyReading(d.floors, event.reading) }))
    else if (event.type === 'device' || event.type === 'reconnected') reload()
  })

  if (!household) {
    return (
      <Message title="You’re not in a household yet">
        <p className="text-muted">Energy belongs to a household. Create one, or ask an owner to invite you.</p>
        <Link to="/households" className={buttonClass()}>
          Create or join a household
        </Link>
      </Message>
    )
  }
  if (role === 'GUEST') {
    return (
      <Message title="Energy is for owners and members">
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
        Loading energy…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load energy.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">Energy</h1>
          <p className="text-muted">Policies, estimates and consumption for {household.name}</p>
        </div>
        <span className="inline-flex h-7 items-center gap-1.5 rounded-full border border-border bg-surface px-3 text-small font-medium text-muted">
          <Icon name="lock" size={14} />
          Hidden from guests
        </span>
      </div>

      <PolicyCards
        policy={data.policy}
        compare={data.compare}
        awayOffCount={awayTurnsOffCount(data.floors)}
        busy={busy}
        onSwitch={(name) => run(() => setEnergyPolicy(getToken(), household.id, name))}
      />

      <div className="grid grid-cols-1 gap-6 wide:grid-cols-[minmax(0,1fr)_400px]">
        <CompareCard compare={data.compare} active={data.policy.active} uncounted={uncountedCount(data.floors)} />
        <TopConsumers top={top} live={liveStatus === 'live'} />
      </div>

      <DailyChart
        days={data.days.slice(-range)}
        estimate={data.compare.find((c) => c.policy === 'COMFORT')}
        unit={unit}
        onUnitChange={setUnit}
        range={range}
        onRangeChange={setRange}
      />

      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
