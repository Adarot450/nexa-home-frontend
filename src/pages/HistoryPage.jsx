import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router'
import CommandTable from '../components/history/CommandTable.jsx'
import FormAlert from '../components/ui/FormAlert.jsx'
import Icon from '../components/ui/Icon.jsx'
import Segmented from '../components/ui/Segmented.jsx'
import Toast from '../components/ui/Toast.jsx'
import { buttonClass, CARD } from '../components/ui/styles.js'
import { useHistoryData } from '../hooks/useHistoryData.js'
import { useHomeAction } from '../hooks/useHomeAction.js'
import { useLiveEvents } from '../hooks/useHomeFeed.js'
import { useUndoRedo } from '../hooks/useUndoRedo.js'
import { sentenceCase } from '../lib/dashboard.js'
import { commandsInRange, RANGES } from '../lib/history.js'

// Command history (`/history`) for the current household (design: Command history).
// The backend's list is its undo stack, newest first: only the latest command can be undone,
// and an undone command leaves the list; Redo runs it again (see useUndoRedo). Owners and members only (the endpoint is 403 for guests).

function Message({ title, children }) {
  return (
    <div className="flex flex-col items-center gap-2.5 px-6 py-10 text-center">
      <h1 className="text-base font-semibold">{title}</h1>
      {children}
    </div>
  )
}

export default function HistoryPage() {
  const { household, feed } = useOutletContext()
  const role = household?.myRole
  const { data, error, loading, reload } = useHistoryData(household?.id, role)
  const { run, busy, failure, dismiss } = useHomeAction(reload)
  const { undo, redo, nextRedo } = useUndoRedo(household?.id, run)
  const [range, setRange] = useState('TODAY')
  // "Today" and the times are relative to when the page opened, like Device detail's history.
  const [now] = useState(() => new Date())
  const memberList = data?.members
  const members = useMemo(() => new Map((memberList ?? []).map((m) => [m.userId, m])), [memberList])

  // No push says a command ran, but every command changes a device, so a device push
  // (or a reconnect, which may have missed some) refetches the list.
  useLiveEvents(feed, (event) => {
    if (event.type === 'device' || event.type === 'reconnected') reload()
  })

  if (!household) {
    return (
      <Message title="You’re not in a household yet">
        <p className="text-muted">Command history belongs to a household. Create one, or ask an owner to invite you.</p>
        <Link to="/households" className={buttonClass()}>
          Create or join a household
        </Link>
      </Message>
    )
  }
  if (role === 'GUEST') {
    return (
      <Message title="Command history is for owners and members">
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
        Loading command history…
      </p>
    )
  }
  if (!data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <FormAlert>{error?.message ?? 'Couldn’t load the command history.'}</FormAlert>
        <button type="button" className={buttonClass()} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }

  const shown = commandsInRange(data.commands, range, now)

  return (
    <>
      {error && <FormAlert>Couldn’t refresh: {error.message}</FormAlert>}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] leading-tight font-[650] tracking-[-0.015em]">Command history</h1>
          <p className="text-muted">
            Everything executed in {household.name}. Only the latest command can be undone.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {nextRedo && (
            <button type="button" className={buttonClass()} onClick={redo} disabled={busy}>
              <Icon name="redo" size={16} />
              Redo “{sentenceCase(nextRedo)}”
            </button>
          )}
          <Segmented label="Range" options={RANGES} value={range} onChange={setRange} />
        </div>
      </div>

      {shown.length === 0 ? (
        <p className={`${CARD} p-6 text-center text-muted`}>
          {data.commands.length === 0 ? 'No commands yet.' : 'No commands in this range.'}
        </p>
      ) : (
        <CommandTable
          commands={shown}
          latest={data.commands[0]}
          members={members}
          now={now}
          busy={busy}
          onUndo={undo}
        />
      )}

      <p className="flex items-center gap-2 text-small text-muted">
        <Icon name="info" size={16} />
        Undo reverses the latest command on every device it changed, and removes it from the list. Redo runs it
        again, until someone runs a new command.
      </p>

      <Toast {...failure} onDismiss={dismiss} />
    </>
  )
}
