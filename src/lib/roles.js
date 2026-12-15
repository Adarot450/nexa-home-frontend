// Tailwind classes that tint a household role, shared by RoleBadge and Avatar
// so a person's role reads the same everywhere.
export const ROLE_TINT = {
  OWNER: 'bg-owner-soft text-owner',
  MEMBER: 'bg-member-soft text-member',
  GUEST: 'bg-guest-soft text-guest',
}

// Household marks (initials tiles): owner households use the accent, others their role's colour.
// Shared by the top bar's switcher and Your households.
export const HOUSEHOLD_TINT = {
  OWNER: 'bg-accent-soft text-accent',
  MEMBER: 'bg-member-soft text-member',
  GUEST: 'bg-guest-soft text-guest',
}
