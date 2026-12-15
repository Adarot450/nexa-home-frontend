import { z } from 'zod'
import { roleSchema } from './home.js'

// Household settings forms. Each mirrors the backend's request record (HouseholdDtos).

const email = z
  .string()
  .trim()
  .min(1, { error: 'Enter their email.' })
  .pipe(z.email({ error: 'Enter a valid email address.' }))

const householdName = z
  .string()
  .trim()
  .min(1, { error: 'Name the household.' })
  .max(80, { error: 'Use 80 characters or fewer.' })

// RenameHouseholdRequest(@NotBlank @Size(max=80) name)
export const householdNameFormSchema = z.object({ name: householdName })

// CreateHouseholdRequest(@NotBlank @Size(max=80) name), plus an optional first floor sent
// afterwards as NameRequest ('' = none; 60 characters is our cap, as on Rooms & groups).
export const createHouseholdFormSchema = z.object({
  name: householdName,
  firstFloor: z.string().trim().max(60, { error: 'Use 60 characters or fewer.' }),
})

// InviteMemberRequest(@NotBlank @Email email, @NotNull role)
export const inviteFormSchema = z.object({ email, role: roleSchema })

const time = z.union([z.literal(''), z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: 'Use HH:MM.' })])

// GuestPermissionDto. The time window is both times or neither ('' = not set), as
// HouseholdService.setGuestPermissions requires.
export const guestPermissionsFormSchema = z
  .object({
    roomIds: z.array(z.string()),
    deviceIds: z.array(z.string()),
    days: z.array(z.string()),
    from: time,
    to: time,
  })
  .refine((form) => (form.from === '') === (form.to === ''), {
    error: 'Set both times, or clear both for all day.',
    path: ['to'],
  })
