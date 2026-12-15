import RoleBadge from '../ui/RoleBadge.jsx'
import { CARD } from '../ui/styles.js'
import SubscriptionRow from './SubscriptionRow.jsx'

// One household's followed devices (design: My subscriptions): its name and the user's role
// there, then a card of rows. `role` is omitted for the households the user has left.
// `rowProps(row)` gives each row's extra props (link, last reading time, note).

export default function SubscriptionGroup({ id, title, role, rows, rowProps, busy, onUnfollow }) {
  return (
    <section className="flex flex-col gap-2.5" aria-labelledby={id}>
      <div className="flex items-center gap-2.5">
        <h2 id={id} className="text-[15px] font-[650]">
          {title}
        </h2>
        {role && <RoleBadge role={role} />}
      </div>
      <ul className={`${CARD} m-0 list-none overflow-hidden p-0`}>
        {rows.map((row) => (
          <SubscriptionRow
            key={row.subscription.id}
            subscription={row.subscription}
            device={row.device}
            busy={busy}
            onUnfollow={onUnfollow}
            {...rowProps(row)}
          />
        ))}
      </ul>
    </section>
  )
}
