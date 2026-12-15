import { z } from 'zod'

// Backend error body: ApiError(code, message, details). Security 401s have no body.
export const apiErrorBodySchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.record(z.string(), z.unknown()).optional(),
})

// Turn a ZodError into { field: firstMessage } for forms.
export function toFieldErrors(zodError) {
  const { fieldErrors } = z.flattenError(zodError)
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [field, messages?.[0]]),
  )
}

// Backend VALIDATION_FAILED `details` → { field: message }, shown like Zod errors.
export function detailsToFieldErrors(details) {
  return Object.fromEntries(Object.entries(details).map(([field, message]) => [field, String(message)]))
}
