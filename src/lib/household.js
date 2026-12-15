import { householdIdSchema } from '../schemas/auth.js'
import { householdSummarySchema, memberSchema } from '../schemas/home.js'
import { apiRequest } from './api.js'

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

// Household settings API (design: Household settings & members). OWNER only, except reading
// the household (any member, through fetchHouseholdDetail in lib/home.js).
const householdPath = (id) => `/households/${encodeURIComponent(id)}`
const memberPath = (id, userId) => `${householdPath(id)}/members/${encodeURIComponent(userId)}`

// Any signed-in user. The caller becomes its OWNER.
export function createHousehold(token, name) {
  return apiRequest('/households', { method: 'POST', body: { name }, token, schema: householdSummarySchema })
}

export function renameHousehold(token, householdId, name) {
  return apiRequest(householdPath(householdId), {
    method: 'PATCH',
    body: { name },
    token,
    schema: householdSummarySchema,
  })
}

// Deletes the household with everything in it, for every member.
export function deleteHousehold(token, householdId) {
  return apiRequest(householdPath(householdId), { method: 'DELETE', token })
}

// The account must already exist; the person is added right away (no pending invite).
export function addMember(token, householdId, email, role) {
  return apiRequest(`${householdPath(householdId)}/members`, {
    method: 'POST',
    body: { email, role },
    token,
    schema: memberSchema,
  })
}

// 409 LAST_OWNER if it would leave the household without an owner.
export function changeMemberRole(token, householdId, userId, role) {
  return apiRequest(`${memberPath(householdId, userId)}/role`, {
    method: 'PATCH',
    body: { role },
    token,
    schema: memberSchema,
  })
}

// Guests only. body: { roomIds, deviceIds, days, from, to } (see guestPermissionsSchema).
export function setGuestPermissions(token, householdId, userId, permissions) {
  return apiRequest(`${memberPath(householdId, userId)}/permissions`, {
    method: 'PUT',
    body: permissions,
    token,
    schema: memberSchema,
  })
}

// 409 LAST_OWNER for the only owner.
export function removeMember(token, householdId, userId) {
  return apiRequest(memberPath(householdId, userId), { method: 'DELETE', token })
}
