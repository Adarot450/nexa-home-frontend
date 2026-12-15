import { useState } from 'react'
import { Link, useOutletContext, useRouteLoaderData } from 'react-router'
import AddDeviceModal from '../components/devices/AddDeviceModal.jsx'
import DeviceFilters from '../components/devices/DeviceFilters.jsx'
import RoomDevices from '../components/devices/RoomDevices.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Icon from '../components/ui/Icon.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass } from '../components/ui/styles.js'
import { useDevicesData } from '../hooks/useDevicesData.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useLiveFloors } from '../hooks/useLiveFloors.js'
import { getToken } from '../lib/auth.js'
import { allDevices, formatWatts, guestCanControl } from '../lib/dashboard.js'
import { EMPTY_FILTERS, countBy, isFiltering, plural, roomSections } from '../lib/devices.js'
import * as homeApi from '../lib/home.js'

// Devices (`/devices`) for the current household (design: Devices + Add device modal).
// Every device, grouped by room, with kind/status filters and a search. Owners and members
// control everything and can add devices; guests control only what their access allows.
// Live pushes update the cards in place; everything is refetched after the user's actions.

function Summary({ floors, devices }) {
  const rooms = floors.reduce((sum, floor) => sum + floor.rooms.length, 0)
  const status = countBy(devices, 'status')
  const watts = devices.reduce((sum, d) => sum + d.powerWatts, 0)
  const parts = [`${plural(devices.length, 'device')} in ${plural(rooms, 'room')}`, `${status.ONLINE ?? 0} online`]
  if (status.FAULT) parts.push(plural(status.FAULT, 'fault'))
  if (status.OFFLINE) parts.push(`${status.OFFLINE} offline`)
  return (
    <p className="text-muted">
      {parts.join(' · ')} ·{' '}
      <span className="font-num font-semibold text-ink tabular-nums">
        {formatWatts(watts)}
        <small className="ml-0.5 text-[0.6em] font-medium text-muted">W</small>
      </span>{' '}
      live
    </p>
  )
}

function EmptyState({ icon, title, children }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
      <span className="mb-1 grid size-14 place-items-center rounded-card bg-surface-2 text-muted">
        <Icon name={icon} size={24} />
      </span>
      <h2 className="text-base font-semibold">{title}</h2>
      {children}
    </div>
  )
}

export default function DevicesPage() {
  const { user } = useRouteLoaderData('root')
  const { household, feed } = useOutletContext()
  const role = household?.myRole
  const { data, error, loading, reload, patch } = useDevicesData(household?.id, role)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  const [filters, setFilters] = useState(EMPTY_FILTERS)
  const [adding, setAdding] = useState(false)

  useLiveFloors(feed, data, reload, patch)

  if (!household) {
    return (
      <EmptyState icon="devices" title="You’re not in a household yet">
        <p className="text-muted">Devices belong to a household. Create one, or ask an owner to invite you.</p>
        <Link to="/households" className={buttonClass()}>
          Create or join a household
        </Link>
      </EmptyState>
    )
  }
  if (loading) {
    return (
      <p className="text-muted" aria-busy="true">
        Loading devices…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load the devices.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  const token = getToken()
  const isGuest = role === 'GUEST'
  const permissions = isGuest ? data.household.members.find((m) => m.userId === user.id)?.permissions : null
  const canControl = (device) => !isGuest || guestCanControl(permissions, device)
  const devices = allDevices(data.floors)
  const sections = roomSections(data.floors, filters)

  const actions = {
    toggle: (device, on) => run(() => homeApi.setDevicePower(token, device.id, on)),
    setBrightness: (device, brightness) => run(() => homeApi.updateDeviceSettings(token, device.id, { brightness })),
    setSetpoint: (device, setpoint) => run(() => homeApi.updateDeviceSettings(token, device.id, { setpoint })),
  }

  async function addDevice(body) {
    await homeApi.addDevice(token, household.id, body)
    setAdding(false)
    reload()
  }

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">Devices</h1>
          <Summary floors={data.floors} devices={devices} />
        </div>
        {!isGuest && (
          <button type="button" className={buttonClass({ variant: 'primary' })} onClick={() => setAdding(true)}>
            <Icon name="plus" size={16} />
            Add device
          </button>
        )}
      </div>

      {devices.length === 0 ? (
        <EmptyState icon="devices" title="No devices yet">
          <p className="text-muted">
            {isGuest ? 'This household has no devices yet.' : 'Add your first device to control it from here.'}
          </p>
        </EmptyState>
      ) : (
        <>
          <DeviceFilters
            filters={filters}
            onChange={setFilters}
            kindCounts={countBy(devices, 'kind')}
            statusCounts={countBy(devices, 'status')}
            total={devices.length}
          />
          {sections.map(({ room, floorName, devices: shown }) => (
            <RoomDevices
              key={room.id}
              room={room}
              floorName={floorName}
              devices={shown}
              canControl={canControl}
              actions={actions}
              busy={busy}
            />
          ))}
          {sections.length === 0 && isFiltering(filters) && (
            <EmptyState icon="search" title="No devices match">
              <button type="button" className={buttonClass()} onClick={() => setFilters(EMPTY_FILTERS)}>
                Clear filters
              </button>
            </EmptyState>
          )}
        </>
      )}

      {adding && (
        <AddDeviceModal
          vendors={data.vendors}
          floors={data.floors}
          onSubmit={addDevice}
          onClose={() => setAdding(false)}
        />
      )}
      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
