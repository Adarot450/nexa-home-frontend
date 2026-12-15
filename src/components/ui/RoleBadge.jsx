import { ROLE_TINT } from '../../lib/roles.js'

// Household role pill (OWNER / MEMBER / GUEST), coloured per role.

export default function RoleBadge({ role, className = '' }) {
  return (
    <span
      className={`inline-flex h-5.5 items-center rounded-md px-2 text-[11px] font-[650] tracking-[0.05em] whitespace-nowrap ${ROLE_TINT[role]} ${className}`}
    >
      {role}
    </span>
  )
}
