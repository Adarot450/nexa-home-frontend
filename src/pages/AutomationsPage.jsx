import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import RuleHistory from '../components/automations/RuleHistory.jsx'
import RuleList from '../components/automations/RuleList.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Icon from '../components/ui/Icon.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass } from '../components/ui/styles.js'
import { useAutomationsData } from '../hooks/useAutomationsData.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useLiveEvents } from '../hooks/useHomeFeed.js'
import { getToken } from '../lib/auth.js'
import { filterRuns, latestRunByRule, runsToday } from '../lib/automations.js'
import { setRuleEnabled } from '../lib/home.js'
import { devicesById } from '../lib/scenes.js'

// Automations (`/automations`) for the current household (design: Automation rules + rule
// history). The rules, each with an enable switch and its latest run, then the home's rule runs.
// Owners and members only; the sidebar hides Automations from guests, and this page tells them so.

function Message({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
      <h1 className="text-base font-semibold">{title}</h1>
      {children}
    </div>
  )
}

function plural(count, word) {
  return `${count} ${count === 1 ? word : `${word}s`}`
}

export default function AutomationsPage() {
  const { household, feed } = useOutletContext()
  const role = household?.myRole
  const { data, error, loading, reload } = useAutomationsData(household?.id, role)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  const [filter, setFilter] = useState({ ruleId: 'ALL', result: 'ALL' })
  // "Today" and the times are relative to when the page opened, like Command history.
  const [now] = useState(() => new Date())
  const floors = data?.floors
  const devices = useMemo(() => (floors ? devicesById(floors) : new Map()), [floors])
  const runs = data?.runs
  const latestRuns = useMemo(() => latestRunByRule(runs ?? []), [runs])

  // No push says a rule ran, but a run changes devices, so a device push (or a reconnect,
  // which may have missed some) refetches the rules and their runs.
  useLiveEvents(feed, (event) => {
    if (event.type === 'device' || event.type === 'reconnected') reload()
  })

  if (!household) {
    return (
      <Message title="You’re not in a household yet">
        <p className="text-muted">Automations belong to a household. Create one, or ask an owner to invite you.</p>
        <Link to="/households" className={buttonClass()}>
          Create or join a household
        </Link>
      </Message>
    )
  }
  if (role === 'GUEST') {
    return (
      <Message title="Automations are for owners and members">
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
        Loading automations…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load the automations.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  const { rules } = data
  const enabled = rules.filter((rule) => rule.enabled).length
  const fired = runsToday(data.runs, now)
  // A rule picked in the history filter that was deleted since falls back to the whole home.
  const shownFilter = rules.some((rule) => rule.id === filter.ruleId) ? filter : { ...filter, ruleId: 'ALL' }
  const toggle = (rule, on) => run(() => setRuleEnabled(getToken(), rule.id, on))

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">Automations</h1>
          <p className="text-muted">
            {plural(rules.length, 'rule')} · {enabled} enabled · fired {plural(fired, 'time')} today
          </p>
        </div>
        <Link to="/automations/new" className={buttonClass({ variant: 'primary' })}>
          <Icon name="plus" size={16} />
          New rule
        </Link>
      </div>

      <RuleList rules={rules} latestRuns={latestRuns} devices={devices} now={now} busy={busy} onToggle={toggle} />

      {rules.length > 0 && (
        <RuleHistory runs={filterRuns(data.runs, shownFilter)} rules={rules} filter={shownFilter} now={now} onFilter={setFilter} />
      )}

      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
