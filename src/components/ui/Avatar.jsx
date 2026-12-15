import { initials } from '../../lib/initials.js'
import { ROLE_TINT } from '../../lib/roles.js'

// Round initials avatar, tinted by household role (no role → owner tint, as in the design).

const SIZE_CLASSES = {
  md: 'size-8.5 text-[13px]',
  sm: 'size-6.5 text-[11px]',
}

export default function Avatar({ name, role = 'OWNER', size = 'md' }) {
  return (
    <span
      className={`grid flex-none place-items-center rounded-full font-bold ${ROLE_TINT[role]} ${SIZE_CLASSES[size]}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}
