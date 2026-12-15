import { Link, useNavigate, useOutletContext, useParams, useRouteLoaderData } from 'react-router'
import DemoTools from '../components/devices/DemoTools.jsx'
import DeviceControlPanel from '../components/devices/DeviceControlPanel.jsx'
import DeviceDetailHeader from '../components/devices/DeviceDetailHeader.jsx'
import DeviceInfoCard from '../components/devices/DeviceInfoCard.jsx'
import DeviceStats from '../components/devices/DeviceStats.jsx'
import StatusHistory from '../components/devices/StatusHistory.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Icon from '../components/ui/Icon.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass } from '../components/ui/styles.js'
import { HISTORY_LIMIT, useDeviceDetailData } from '../hooks/useDeviceDetailData.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useLiveEvents } from '../hooks/useHomeFeed.js'
import { useLiveFloors } from '../hooks/useLiveFloors.js'
import { getToken } from '../lib/auth.js'
import { guestCanControl } from '../lib/dashboard.js'
import { deviceStats, findDevice } from '../lib/devices.js'
import * as homeApi from '../lib/home.js'
import { followableMetrics, followChanges } from '../lib/subscriptions.js'
import { deviceIdParamSchema } from '../schemas/devices.js'

// Device detail (`/devices/:deviceId`, design: Device detail) for a device of the current
// household: live stats, controls, status history and details. Anyone can follow it;
// owners can delete it; owners and members get the demo tools. Live pushes update the
// device in place, and a status change refetches the history.

function NotFound() {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
      <span className="mb-1 grid size-14 place-items-center rounded-card bg-surface-2 text-muted">
        <Icon name="devices" size={24} />
      </span>
      <h1 className="text-base font-semibold">Device not found</h1>
      <p className="text-muted">It may have been deleted, or it belongs to another household.</p>
      <Link to="/devices" className={buttonClass()}>
        Back to devices
      </Link>
    </div>
  )
}

export default function DeviceDetailPage() {
  const { user } = useRouteLoaderData('root')
  const { household, feed } = useOutletContext()
  const navigate = useNavigate()
  const param = deviceIdParamSchema.safeParse(useParams().deviceId)
  const deviceId = param.success ? param.data : null
  const role = household?.myRole
  const { data, error, loading, reload, patch } = useDeviceDetailData(household?.id, role, deviceId)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  const found = data && deviceId ? findDevice(data.floors, deviceId) : null

  useLiveFloors(feed, data, reload, patch)
  useLiveEvents(feed, (event) => {
    if (event.type === 'device' && event.device.id === deviceId && event.device.status !== found?.device.status) {
      reload()
    }
  })

  if (!deviceId || !household) return <NotFound />
  if (loading) {
    return (
      <p className="text-muted" aria-busy="true">
        Loading device…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load the device.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }
  if (!found) return <NotFound />

  const { device, room, floor } = found
  const token = getToken()
  const isGuest = role === 'GUEST'
  const permissions = isGuest ? data.household.members.find((m) => m.userId === user.id)?.permissions : null
  const canControl = !isGuest || guestCanControl(permissions, device)
  const subscriptions = data.subscriptions.filter((s) => s.deviceId === device.id)

  const actions = {
    toggle: (d, on) => run(() => homeApi.setDevicePower(token, d.id, on)),
    setBrightness: (d, brightness) => run(() => homeApi.updateDeviceSettings(token, d.id, { brightness })),
    setSetpoint: (d, setpoint) => run(() => homeApi.updateDeviceSettings(token, d.id, { setpoint })),
  }
  const followMetrics = followableMetrics(device)
  // Creates first, then deletes, so a failure never leaves the device unfollowed.
  const follow = (metric, on) =>
    run(async () => {
      const { create, remove } = followChanges(subscriptions, followMetrics, metric, on)
      for (const m of create) await homeApi.followDevice(token, device.id, m)
      await Promise.all(remove.map((id) => homeApi.unfollow(token, id)))
    })
  const remove = () =>
    run(async () => {
      await homeApi.deleteDevice(token, device.id)
      navigate('/devices', { replace: true })
    })

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}

      <DeviceDetailHeader
        device={device}
        room={room}
        floor={floor}
        subscriptions={subscriptions}
        followMetrics={followMetrics}
        canDelete={role === 'OWNER'}
        busy={busy}
        onFollow={follow}
        onDelete={remove}
      />

      <div className="grid items-start gap-5 wide:grid-cols-[minmax(0,1fr)_380px]">
        <div className="flex min-w-0 flex-col gap-5">
          <DeviceStats stats={deviceStats(device, room.totalWatts)} />
          {device.kind !== 'SENSOR' && (
            <DeviceControlPanel device={device} canControl={canControl} busy={busy} actions={actions} />
          )}
          <StatusHistory history={data.history} limit={HISTORY_LIMIT} />
        </div>
        <div className="flex flex-col gap-5">
          <DeviceInfoCard device={device} room={room} floor={floor} />
          {!isGuest && (
            <DemoTools
              device={device}
              busy={busy}
              onSimulate={(metric, value) => run(() => homeApi.simulateReading(token, device.id, metric, value))}
              onFault={(reason) => run(() => homeApi.forceFault(token, device.id, reason))}
              onOffline={() => run(() => homeApi.setDeviceOffline(token, device.id))}
              onReconnect={() => run(() => homeApi.reconnectDevice(token, device.id))}
            />
          )}
        </div>
      </div>

      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
