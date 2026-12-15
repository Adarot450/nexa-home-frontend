import { useState } from 'react'
import { accessLine, ROLE_OPTIONS } from '../../lib/members.js'
import Avatar from '../ui/Avatar.jsx'
import Icon from '../ui/Icon.jsx'
import RoleBadge from '../ui/RoleBadge.jsx'
import { buttonClass, CARD } from '../ui/styles.js'
import InviteForm from './InviteForm.jsx'

// Members card (design: Household › Members): who's in the household, their role and access.
// Owners (`canEdit`) change roles, remove members, pick a guest to edit and invite people.
// `roleError` = the backend's refusal of the last role change or removal ({ code, message }),
// e.g. LAST_OWNER, shown above the table.

const CELL = 'px-4 py-3 align-middle'
const ICON_BUTTON =
  'grid size-8 cursor-pointer place-items-center rounded-lg text-ink-2 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35'

function RoleSelect({ member, busy, invalid, onChange }) {
  return (
    <span className="relative inline-flex">
      <select
        value={member.role}
        disabled={busy}
        aria-label={`Role of ${member.name}`}
        aria-invalid={invalid}
        onChange={(event) => onChange(event.target.value)}
        className={`h-8 w-32.5 cursor-pointer appearance-none rounded-lg border bg-surface pr-8 pl-2.5 text-small font-semibold text-ink focus:ring-3 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
          invalid ? 'border-fault ring-3 ring-fault-soft' : 'border-border-strong focus:border-accent focus:ring-accent-soft'
        }`}
      >
        {ROLE_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <span className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-muted">
        <Icon name="chev-down" size={14} />
      </span>
    </span>
  )
}

// Trash button with an inline "Remove? Keep / Remove" step.
function RemoveButton({ member, isMe, lastOwner, busy, onRemove }) {
  const [confirming, setConfirming] = useState(false)
  if (!confirming) {
    return (
      <button
        type="button"
        className={ICON_BUTTON}
        disabled={busy || lastOwner}
        aria-label={lastOwner ? 'Can’t remove the last owner' : isMe ? 'Leave the household' : `Remove ${member.name}`}
        title={lastOwner ? 'Can’t remove the last owner' : undefined}
        onClick={() => setConfirming(true)}
      >
        <Icon name="trash" size={16} />
      </button>
    )
  }
  return (
    <div className="flex items-center justify-end gap-1.5" role="group" aria-label="Confirm remove">
      <button type="button" className={buttonClass({ variant: 'ghost', size: 'sm' })} onClick={() => setConfirming(false)}>
        Keep
      </button>
      <button
        type="button"
        className={buttonClass({ variant: 'dangerSolid', size: 'sm' })}
        disabled={busy}
        onClick={() => {
          setConfirming(false)
          onRemove()
        }}
      >
        {isMe ? 'Leave' : 'Remove'}
      </button>
    </div>
  )
}

function MemberRow({ member, rooms, isMe, lastOwner, canEdit, selected, roleInvalid, busy, onSelect, onRoleChange, onRemove }) {
  const isGuest = member.role === 'GUEST'
  const access = accessLine(member, rooms)
  return (
    <tr className={`border-t border-border ${selected ? 'bg-accent-soft' : ''}`}>
      <th scope="row" className={`${CELL} text-left font-medium`}>
        <div className="flex items-center gap-2.5">
          <Avatar name={member.name} role={member.role} />
          <div className="min-w-0">
            <div className="font-semibold">
              {member.name}
              {isMe && <span className="font-medium text-muted"> (you)</span>}
            </div>
            {member.email && <div className="truncate text-caption text-muted">{member.email}</div>}
          </div>
        </div>
      </th>
      <td className={CELL}>
        {canEdit ? (
          <RoleSelect member={member} busy={busy} invalid={roleInvalid} onChange={onRoleChange} />
        ) : (
          <RoleBadge role={member.role} />
        )}
      </td>
      <td className={`${CELL} text-small ${isGuest ? '' : 'text-muted'}`}>
        {canEdit && isGuest ? (
          <button
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
            className="cursor-pointer text-left font-medium text-ink underline decoration-border-strong underline-offset-3 hover:decoration-accent"
          >
            {access}
          </button>
        ) : (
          access
        )}
      </td>
      {canEdit && (
        <td className={`${CELL} text-right`}>
          <RemoveButton member={member} isMe={isMe} lastOwner={lastOwner} busy={busy} onRemove={onRemove} />
        </td>
      )}
    </tr>
  )
}

export default function MembersCard({
  members,
  rooms,
  meId,
  canEdit,
  busy,
  selectedGuestId,
  roleError,
  onSelectGuest,
  onRoleChange,
  onRemove,
  onInvite,
}) {
  const owners = members.filter((m) => m.role === 'OWNER').length
  return (
    <section className={CARD} aria-labelledby="members-heading">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-4">
        <h2 id="members-heading" className="text-base font-[650]">
          Members
        </h2>
        <span className="text-small text-muted">
          {members.length} {members.length === 1 ? 'member' : 'members'}
        </span>
      </div>

      {roleError && (
        <div role="alert" className="mx-5 mt-4 flex items-start gap-2.5 rounded-xl border border-fault/30 bg-fault-soft px-4 py-3 text-fault">
          <Icon name="alert" size={20} />
          <div className="flex flex-col gap-1">
            <code className="font-mono text-caption font-semibold">{roleError.code}</code>
            <span className="text-control font-medium">{roleError.message}</span>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-160 border-collapse text-[13px]">
          <thead>
            <tr className="text-left text-caption font-semibold tracking-[0.04em] text-muted uppercase">
              <th scope="col" className={`${CELL} w-[40%]`}>Member</th>
              <th scope="col" className={`${CELL} w-[22%]`}>Role</th>
              <th scope="col" className={`${CELL} w-[26%]`}>Access</th>
              {canEdit && (
                <th scope="col" className={`${CELL} w-[12%]`}>
                  <span className="sr-only">Remove</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <MemberRow
                key={member.userId}
                member={member}
                rooms={rooms}
                isMe={member.userId === meId}
                lastOwner={member.role === 'OWNER' && owners <= 1}
                canEdit={canEdit}
                selected={member.userId === selectedGuestId}
                roleInvalid={roleError?.userId === member.userId}
                busy={busy}
                onSelect={() => onSelectGuest(member.userId)}
                onRoleChange={(role) => onRoleChange(member, role)}
                onRemove={() => onRemove(member)}
              />
            ))}
          </tbody>
        </table>
      </div>

      {canEdit && (
        <div className="border-t border-border">
          <InviteForm onInvite={onInvite} />
        </div>
      )}
    </section>
  )
}
