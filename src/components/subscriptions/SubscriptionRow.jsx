import { Link } from 'react-router'
import { formatTime } from '../../lib/dashboard.js'
import { statusChangeText } from '../../lib/devices.js'
import { metricLabel, subscriptionIcon, subscriptionValues } from '../../lib/subscriptions.js'
import { StatusBadge } from '../devices/DeviceControls.jsx'
import Icon from '../ui/Icon.jsx'
import { buttonClass } from '../ui/styles.js'

// One followed device (design: My subscriptions): icon, name and what is followed, the current
// value(s), status, and Unfollow. `device` is null when it was deleted or the user left its
// household (`note` says which). The name links to Device detail only for the current household,
// since that page looks devices up there. `lastAt` = when its last live reading came (ISO).

const ICON_TINT = {
  FAULT: 'bg-fault-soft text-fault',
  OFFLINE: 'bg-surface-3 text-faint',
}

const STATUS_LINE = { ONLINE: 'Online', OFF: 'Switched off' }

function Values({ values }) {
  if (values.length === 0) {
    return (
      <span className="font-num tracking-[0.1em] text-faint" aria-label="No readings">
        — — —
      </span>
    )
  }
  return (
    <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      {values.map(({ key, value, unit }) => (
        <span key={key} className="font-num text-xl leading-tight font-semibold tabular-nums">
          {value}
          {unit && <small className="ml-0.5 text-[13px] font-medium text-muted">{unit}</small>}
        </span>
      ))}
    </div>
  )
}

function Status({ device, lastAt }) {
  if (device.status === 'FAULT' || device.status === 'OFFLINE') {
    return (
      <div className="flex flex-col gap-1">
        <StatusBadge status={device.status} />
        <span className="text-caption text-muted">{statusChangeText({ status: device.status, message: device.statusMessage })}</span>
      </div>
    )
  }
  return (
    <span className="text-caption text-muted">
      {lastAt ? `Updated ${formatTime(lastAt)} · ` : ''}
      {STATUS_LINE[device.status]}
    </span>
  )
}

export default function SubscriptionRow({ subscription, device, note, linkable, lastAt, busy, onUnfollow }) {
  const name = device?.name ?? 'Removed device'
  const dim = !device || device.status === 'OFFLINE'
  const iconTint = device ? (ICON_TINT[device.status] ?? 'bg-accent-soft text-accent') : 'bg-surface-3 text-faint'

  return (
    <li
      className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-b border-border px-5 py-4 last:border-b-0 sm:grid-cols-[auto_minmax(0,1fr)_minmax(0,220px)_minmax(0,170px)_auto] ${dim ? 'bg-surface-2' : ''}`}
    >
      <span className={`grid size-10 place-items-center rounded-input ${iconTint}`} aria-hidden="true">
        <Icon name={subscriptionIcon(subscription, device)} size={20} />
      </span>
      <div className="min-w-0">
        {linkable && device ? (
          <Link to={`/devices/${device.id}`} className="block truncate font-semibold hover:text-accent">
            {name}
          </Link>
        ) : (
          <div className={`truncate font-semibold ${dim ? 'text-muted' : ''}`}>{name}</div>
        )}
        <div className="text-caption text-muted">{device ? metricLabel(subscription.metric) : note}</div>
      </div>

      <div className="col-span-3 col-start-1 row-start-2 flex flex-wrap items-center justify-between gap-3 sm:contents">
        <div className="min-w-0">{device && <Values values={subscriptionValues(subscription, device)} />}</div>
        <div className="min-w-0">{device && <Status device={device} lastAt={lastAt} />}</div>
      </div>

      <button
        type="button"
        className={`${buttonClass({ size: 'sm' })} col-start-3 row-start-1 sm:col-start-auto sm:row-start-auto`}
        disabled={busy}
        onClick={() => onUnfollow(subscription.id)}
        aria-label={`Unfollow ${name}${device ? `, ${metricLabel(subscription.metric)}` : ''}`}
      >
        <Icon name="x" size={14} />
        Unfollow
      </button>
    </li>
  )
}
