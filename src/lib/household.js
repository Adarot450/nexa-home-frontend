import { householdIdSchema } from '../schemas/auth.js'

// The household the user picked in the top bar's switcher, kept in localStorage so it
// survives reloads. Only the id is stored; the household itself always comes from /auth/me.
const HOUSEHOLD_KEY = 'nexa.household'

// The saved household if the user still belongs to it, else their first one (or undefined).
export function pickCurrentHousehold(households) {
  const saved = householdIdSchema.safeParse(localStorage.getItem(HOUSEHOLD_KEY))
  return (saved.success && households.find((h) => h.id === saved.data)) || households[0]
}

export function saveCurrentHouseholdId(id) {
  localStorage.setItem(HOUSEHOLD_KEY, id)
}
