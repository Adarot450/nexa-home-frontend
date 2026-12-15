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
import { useLiveFloors } from '../hooks/useLiveFloors.js'
import { useUndoRedo } from '../hooks/useUndoRedo.js'
import { getToken } from '../lib/auth.js'
import { allDevices, deviceHealth, openAlerts as pickOpenAlerts } from '../lib/dashboard.js'
import * as homeApi from '../lib/home.js'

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
  const { household, feed, liveStatus, markAlertRead } = useOutletContext()
  const role = household?.myRole
  const { data, error, loading, reload, patch } = useDashboardData(household?.id, role)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  const { undo, redo, nextRedo, forget } = useUndoRedo(household?.id, run)

  useLiveFloors(feed, data, reload, patch)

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

  // A new command clears the backend's redo stack, so Redo goes away with it.
  const command = (action) => {
    forget()
    return run(action)
  }
  const actions = {
    acknowledge: (alertId) =>
      run(async () => {
        await homeApi.acknowledgeAlert(token, homeId, alertId)
        markAlertRead(alertId)
      }),
    goodNight: () => command(() => homeApi.runGoodNight(token, homeId)),
    turnOffArea: (areaId) => command(() => homeApi.turnOffArea(token, homeId, areaId)),
    turnOnArea: (areaId) => command(() => homeApi.turnOnArea(token, homeId, areaId)),
    runScene: (scene) => command(() => homeApi.runScene(token, homeId, scene.id)),
    toggleDevice: (device, on) => command(() => homeApi.setDevicePower(token, device.id, on)),
    setBrightness: (device, brightness) =>
      command(() => homeApi.updateDeviceSettings(token, device.id, { brightness })),
    setSetpoint: (device, setpoint) => command(() => homeApi.updateDeviceSettings(token, device.id, { setpoint })),
  }

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}
      {unacknowledged ? (
        <CriticalAlertBanner
          alert={unacknowledged}
          canAcknowledge={!isGuest}
          onAcknowledge={actions.acknowledge}
          onView={markAlertRead}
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
        onUndo={undo}
        nextRedo={isGuest ? null : nextRedo}
        onRedo={redo}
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
          onSetpoint={actions.setSetpoint}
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
