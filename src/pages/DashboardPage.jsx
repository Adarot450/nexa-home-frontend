import { Link, useOutletContext, useRouteLoaderData } from 'react-router'
import { AcknowledgedAlertNotice, CriticalAlertBanner } from '../components/dashboard/AlertBanner.jsx'
import DashboardHeader from '../components/dashboard/DashboardHeader.jsx'
import GuestView, { GuestAccessBanner } from '../components/dashboard/GuestView.jsx'
import MemberView from '../components/dashboard/MemberView.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass } from '../components/ui/styles.js'
import { useDashboardData } from '../hooks/useDashboardData.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useLiveEvents } from '../hooks/useHomeFeed.js'
import { getToken } from '../lib/auth.js'
import { allDevices, deviceHealth, openAlerts as pickOpenAlerts } from '../lib/dashboard.js'
import * as homeApi from '../lib/home.js'
import { applyDevice, applyReading, upsertAlert } from '../lib/liveUpdates.js'

// Dashboard (`/`) for the current household (design: Dashboard — Owner / Guest).
// Owners and members see the house overview with actions; guests see the devices
// they may use. Live pushes (devices, readings, alerts) are merged in as they arrive;
// everything is refetched after the user's own actions and after a reconnect.

function NoHousehold() {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
      <h1 className="text-xl font-[650]">You’re not in a household yet</h1>
      <p className="text-muted">Create a household, or ask an owner to invite you to theirs.</p>
      <Link to="/households" className={buttonClass()}>
        Create or join a household
      </Link>
    </div>
  )
}

export default function DashboardPage() {
  const { user } = useRouteLoaderData('root')
  const { household, feed, liveStatus } = useOutletContext()
  const role = household?.myRole
  const { data, error, loading, reload, patch } = useDashboardData(household?.id, role)
  const { run, busy, failure, dismiss } = useHomeAction(reload)

  useLiveEvents(feed, (event) => {
    if (event.type === 'reconnected') return reload()
    if (event.type === 'reading') return patch((d) => ({ ...d, floors: applyReading(d.floors, event.reading) }))
    if (event.type === 'alert') return patch((d) => ({ ...d, alerts: upsertAlert(d.alerts, event.alert) }))
    if (event.type === 'device') {
      // A device we don't have in that room (new or moved) needs the whole tree again.
      const known = data && applyDevice(data.floors, event.device).found
      if (!known) return reload()
      patch((d) => ({ ...d, floors: applyDevice(d.floors, event.device).floors }))
    }
  })

  if (!household) return <NoHousehold />
  if (loading) {
    return (
      <p className="text-muted" aria-busy="true">
        Loading {household.name}…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load the dashboard.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  const token = getToken()
  const homeId = household.id
  const isGuest = role === 'GUEST'
  const devices = allDevices(data.floors)
  const houseWatts = data.floors.reduce((sum, floor) => sum + floor.totalWatts, 0)
  const open = pickOpenAlerts(data.alerts)
  const unacknowledged = open.find((a) => a.severity === 'CRITICAL' && !a.acknowledged)
  const acknowledged = open.find((a) => a.severity === 'CRITICAL' && a.acknowledged)
  const permissions = isGuest
    ? data.household.members.find((m) => m.userId === user.id)?.permissions
    : null

  const actions = {
    acknowledge: (alertId) => run(() => homeApi.acknowledgeAlert(token, homeId, alertId)),
    goodNight: () => run(() => homeApi.runGoodNight(token, homeId)),
    undo: () => run(() => homeApi.undoLastCommand(token, homeId)),
    turnOffArea: (areaId) => run(() => homeApi.turnOffArea(token, homeId, areaId)),
    turnOnArea: (areaId) => run(() => homeApi.turnOnArea(token, homeId, areaId)),
    runScene: (scene) => run(() => homeApi.runScene(token, homeId, scene.id)),
    toggleDevice: (device, on) => run(() => homeApi.setDevicePower(token, device.id, on)),
    setBrightness: (device, brightness) =>
      run(() => homeApi.updateDeviceSettings(token, device.id, { brightness })),
  }

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}
      {unacknowledged ? (
        <CriticalAlertBanner
          alert={unacknowledged}
          canAcknowledge={!isGuest}
          onAcknowledge={actions.acknowledge}
          busy={busy}
        />
      ) : (
        acknowledged &&
        !isGuest && (
          <AcknowledgedAlertNotice alert={acknowledged} byYou={acknowledged.acknowledgedBy === user.id} />
        )
      )}
      {isGuest && <GuestAccessBanner householdName={household.name} permissions={permissions} />}

      <DashboardHeader
        userName={user.name}
        health={deviceHealth(devices)}
        subtitle={isGuest ? 'Devices outside your access are shown read-only.' : undefined}
        lastCommand={isGuest ? null : data.commands[0]}
        onUndo={actions.undo}
        onGoodNight={isGuest ? undefined : actions.goodNight}
        busy={busy}
      />

      {isGuest ? (
        <GuestView
          floors={data.floors}
          permissions={permissions}
          openAlerts={open}
          onToggle={actions.toggleDevice}
          onBrightness={actions.setBrightness}
          busy={busy}
        />
      ) : (
        <MemberView
          householdName={household.name}
          data={data}
          openAlerts={open}
          houseWatts={houseWatts}
          live={liveStatus === 'live'}
          actions={actions}
          busy={busy}
        />
      )}

      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
