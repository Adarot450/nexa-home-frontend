import { Link, useOutletContext, useRouteLoaderData } from 'react-router'
import SubscriptionGroup from '../components/subscriptions/SubscriptionGroup.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Icon from '../components/ui/Icon.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass, CARD } from '../components/ui/styles.js'
import { useFollowFeed } from '../hooks/useFollowFeed.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useSubscriptionsData } from '../hooks/useSubscriptionsData.js'
import { getToken } from '../lib/auth.js'
import { plural } from '../lib/devices.js'
import { unfollow } from '../lib/home.js'
import {
  applyFollowDevice,
  applyFollowReading,
  followedHomeIds,
  lastReadingAt,
  liveStreamCount,
  subscriptionGroups,
} from '../lib/subscriptions.js'

// My subscriptions (`/subscriptions`, design: My subscriptions): every device the user follows,
// in every household they belong to, grouped by household, with live values. Anyone can follow
// (from Device detail) and unfollow their own. The page opens its own live connection
// (useFollowFeed), since the app shell's feed only covers the current household.

function LivePill({ status, streams }) {
  if (status === 'reconnecting') {
    return (
      <span role="status" className="inline-flex h-7.5 items-center gap-2 rounded-full bg-warning-soft px-3 text-small font-semibold text-warning">
        <Icon name="refresh" size={14} />
        Reconnecting…
      </span>
    )
  }
  if (status !== 'live' || streams === 0) return null
  return (
    <span role="status" className="inline-flex h-7.5 items-center gap-2 rounded-full bg-online-soft px-3 text-small font-semibold text-online">
      <span className="relative size-2 rounded-full bg-current" aria-hidden="true">
        <span className="absolute -inset-1 animate-live-ping rounded-full border-2 border-current" />
      </span>
      {plural(streams, 'stream')} live
    </span>
  )
}

export default function SubscriptionsPage() {
  const { user, households } = useRouteLoaderData('root')
  const { household: current } = useOutletContext()
  const householdIds = households.map((h) => h.id).join(',')
  const { data, error, loading, reload, patch } = useSubscriptionsData(user.id, householdIds)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  const homeIds = data ? followedHomeIds(data.subscriptions, households).join(',') : ''

  const liveStatus = useFollowFeed(data ? user.id : null, homeIds, (event) => {
    if (event.type === 'reconnected') return reload()
    if (event.type === 'reading') {
      return patch((d) => applyFollowReading(d, event.reading, new Date().toISOString()))
    }
    if (event.type === 'device') {
      // Only the followed devices matter; another device of the household changes nothing here.
      if (!data.subscriptions.some((s) => s.deviceId === event.device.id)) return
      if (!applyFollowDevice(data, event.device).found) return reload()
      patch((d) => applyFollowDevice(d, event.device).data)
    }
  })

  if (loading) {
    return (
      <p className="text-muted" aria-busy="true">
        Loading subscriptions…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load your subscriptions.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  const { groups, left } = subscriptionGroups(data.subscriptions, households, data.floorsByHome)
  const token = getToken()
  const onUnfollow = (subscriptionId) => run(() => unfollow(token, subscriptionId))
  const rowProps = (homeId) => (row) => ({
    linkable: homeId === current?.id,
    lastAt: lastReadingAt(data.lastAt, row.subscription),
    note: homeId ? 'Removed from this household' : 'You left this household · no more readings',
  })

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">My subscriptions</h1>
          <p className="text-muted">Devices and readings you follow, live, across all your households</p>
        </div>
        <LivePill status={liveStatus} streams={liveStreamCount(groups)} />
      </div>

      {data.subscriptions.length === 0 ? (
        <div className={`${CARD} flex flex-col items-center gap-2.5 px-6 py-10 text-center`}>
          <span className="mb-1 grid size-14 place-items-center rounded-card bg-surface-2 text-muted">
            <Icon name="eye" size={24} />
          </span>
          <h2 className="text-base font-semibold">You don’t follow any devices yet</h2>
          <p className="text-muted">Open a device and switch on Follow to see its readings here, live.</p>
          <Link to="/devices" className={buttonClass()}>
            Go to devices
          </Link>
        </div>
      ) : (
        <>
          {groups.map(({ household, rows }) => (
            <SubscriptionGroup
              key={household.id}
              id={`subs-${household.id}`}
              title={household.name}
              role={household.myRole}
              rows={rows}
              rowProps={rowProps(household.id)}
              busy={busy}
              onUnfollow={onUnfollow}
            />
          ))}
          {left.length > 0 && (
            <SubscriptionGroup
              id="subs-left"
              title="Households you’ve left"
              rows={left}
              rowProps={rowProps(null)}
              busy={busy}
              onUnfollow={onUnfollow}
            />
          )}
        </>
      )}

      <p className="flex items-center gap-2 text-small text-muted">
        <Icon name="info" size={16} />
        Follow a device from its detail page. Its readings come in here live, whichever household is current.
      </p>

      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
