import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import AlertList from '../components/alerts/AlertList.jsx'
import { PowerSwitch } from '../components/devices/DeviceControls.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Icon from '../components/ui/Icon.jsx'
import Segmented from '../components/ui/Segmented.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass, CARD } from '../components/ui/styles.js'
import { useAlertsData } from '../hooks/useAlertsData.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useLiveEvents } from '../hooks/useHomeFeed.js'
import { alertCounts, deviceLocations, filterAlerts, SEVERITY_FILTERS } from '../lib/alerts.js'
import { getToken } from '../lib/auth.js'
import { acknowledgeAlert, resolveAlert } from '../lib/home.js'
import { upsertAlert } from '../lib/liveUpdates.js'

// Alerts center (`/alerts`) for the current household (design: Alerts center + notifications).
// Every alert, newest first, filtered on the client by severity and "Open only".
// Owners and members acknowledge and resolve; guests can read the list only.

export default function AlertsPage() {
  const { household, feed, markAlertRead } = useOutletContext()
  const role = household?.myRole
  const viewOnly = role === 'GUEST'
  const { data, error, loading, reload, patch } = useAlertsData(household?.id, role)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  const [severity, setSeverity] = useState('ALL')
  const [openOnly, setOpenOnly] = useState(false)
  // Times are relative to when the page opened, like Command history.
  const [now] = useState(() => new Date())
  const floors = data?.floors
  const locations = useMemo(() => (floors ? deviceLocations(floors) : new Map()), [floors])
  const memberList = data?.members
  const members = useMemo(() => new Map((memberList ?? []).map((m) => [m.userId, m])), [memberList])

  // WARNING and CRITICAL alerts are pushed when raised, escalated or resolved. INFO ones and
  // acknowledgements aren't, but a device coming back (an INFO alert that resolves the earlier
  // ones) is a device push, so that, or a reconnect, refetches.
  useLiveEvents(feed, (event) => {
    if (event.type === 'alert') patch((d) => ({ ...d, alerts: upsertAlert(d.alerts, event.alert) }))
    if (event.type === 'device' || event.type === 'reconnected') reload()
  })

  if (!household) {
    return (
      <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
        <h1 className="text-base font-semibold">You’re not in a household yet</h1>
        <p className="text-muted">Alerts belong to a household. Create one, or ask an owner to invite you.</p>
        <Link to="/households" className={buttonClass()}>
          Create or join a household
        </Link>
      </div>
    )
  }
  if (loading) {
    return (
      <p className="text-muted" aria-busy="true">
        Loading alerts…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load the alerts.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  const counts = alertCounts(data.alerts)
  const shown = filterAlerts(data.alerts, { severity, openOnly })
  const token = getToken()

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">Alerts</h1>
          <p className="text-muted">
            {counts.open} open{counts.escalated > 0 && ` · ${counts.escalated} escalated`} · CRITICAL alerts
            escalate to every member if nobody acknowledges them in time
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-2.5 text-small font-semibold">
            Open only
            <PowerSwitch on={openOnly} label="Show open alerts only" onChange={setOpenOnly} />
          </span>
          <Segmented label="Severity" options={SEVERITY_FILTERS} value={severity} onChange={setSeverity} />
        </div>
      </div>

      {shown.length === 0 ? (
        <p className={`${CARD} p-6 text-center text-muted`}>
          {data.alerts.length === 0 ? 'No alerts yet. Everything is running normally.' : 'No alerts match these filters.'}
        </p>
      ) : (
        <AlertList
          alerts={shown}
          members={members}
          locations={locations}
          now={now}
          viewOnly={viewOnly}
          busy={busy}
          onAcknowledge={(alertId) =>
            run(async () => {
              await acknowledgeAlert(token, household.id, alertId)
              markAlertRead(alertId)
            })
          }
          onResolve={(alertId) =>
            run(async () => {
              await resolveAlert(token, household.id, alertId)
              markAlertRead(alertId)
            })
          }
        />
      )}

      {viewOnly && (
        <p className="flex items-center gap-2 text-small text-muted">
          <Icon name="eye" size={16} />
          View only. Owners and members acknowledge and resolve alerts.
        </p>
      )}

      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
