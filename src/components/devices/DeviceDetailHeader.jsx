import { useState } from 'react'
import { Link } from 'react-router'
import { deviceIcon } from '../../lib/dashboard.js'
import { KIND_LABEL } from '../../lib/devices.js'
import Icon from '../ui/Icon.jsx'
import { buttonClass } from '../ui/styles.js'
import { PowerSwitch, StatusBadge } from './DeviceControls.jsx'

// Device detail's breadcrumb and title row (design: Device detail): icon, name, status,
// vendor · kind · room line, the Follow switch and (owners only) Delete with a confirm step.

const ICON_TINT = {
  FAULT: 'bg-fault-soft text-fault',
  OFFLINE: 'bg-surface-3 text-faint',
}

function Breadcrumb({ device, room }) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-small text-muted">
      <Link to="/devices" className="hover:text-ink">
        Devices
      </Link>
      <Icon name="chev-right" size={14} />
      <span>{room.name}</span>
      <Icon name="chev-right" size={14} />
      <span className="text-ink" aria-current="page">
        {device.name}
      </span>
    </nav>
  )
}

function DeleteControl({ device, busy, onDelete }) {
  const [confirming, setConfirming] = useState(false)
  if (!confirming) {
    return (
      <button type="button" className={buttonClass({ variant: 'danger' })} onClick={() => setConfirming(true)}>
        <Icon name="trash" size={16} />
        Delete
      </button>
    )
  }
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm delete">
      <span className="text-small font-medium">Delete {device.name}? This can’t be undone.</span>
      <button type="button" className={buttonClass()} onClick={() => setConfirming(false)}>
        Cancel
      </button>
      <button type="button" className={buttonClass({ variant: 'dangerSolid' })} disabled={busy} onClick={onDelete}>
        Delete device
      </button>
    </div>
  )
}

export default function DeviceDetailHeader({ device, room, floor, following, canDelete, busy, onFollow, onDelete }) {
  const iconTint = ICON_TINT[device.status] ?? 'bg-accent-soft text-accent'
  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb device={device} room={room} />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <div className={`grid size-14 flex-none place-items-center rounded-card ${iconTint}`}>
            <Icon name={deviceIcon(device)} size={24} />
          </div>
          <div className="flex min-w-0 flex-col gap-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">{device.name}</h1>
              <StatusBadge status={device.status} />
            </div>
            <p className="text-small text-muted">
              {device.vendorName} · {KIND_LABEL[device.kind]} · {room.name}, {floor.name}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex h-10 items-center gap-2.5 rounded-input border border-border-strong bg-surface px-3.5 text-control font-semibold">
            <Icon name="bell" size={16} />
            <span>Follow this device</span>
            <PowerSwitch on={following} label="Follow this device" disabled={busy} onChange={onFollow} />
          </div>
          {canDelete && <DeleteControl device={device} busy={busy} onDelete={onDelete} />}
        </div>
      </div>
    </div>
  )
}
