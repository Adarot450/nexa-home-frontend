import { z } from 'zod'
import { deviceKindSchema } from './home.js'

// Add device form. Mirrors the backend's AddDeviceRequest
// (@NotNull vendor, @NotNull kind, @NotBlank @Size(max=60) name, @NotBlank roomId, params).
// `load` (W) is optional and only sent for lights and plugs, as ratedWatts / loadWatts.
export const addDeviceFormSchema = z.object({
  vendor: z.string().min(1, { error: 'Pick a vendor.' }),
  kind: deviceKindSchema.or(z.literal('')).refine((kind) => kind !== '', { error: 'Pick a kind.' }),
  name: z
    .string()
    .trim()
    .min(1, { error: 'Name the device.' })
    .max(60, { error: 'Use 60 characters or fewer.' }),
  roomId: z.string().min(1, { error: 'Pick a room.' }),
  load: z
    .string()
    .trim()
    .transform((value) => value.replace(/,/g, ''))
    .refine((value) => value === '' || (Number.isFinite(Number(value)) && Number(value) > 0), {
      error: 'Enter watts as a number above 0, or leave it empty.',
    }),
})

// The `:deviceId` URL param. It is only used to find the device in the household's own
// tree and is encoded in request paths; this just rejects junk before it gets that far.
export const deviceIdParamSchema = z.string().trim().min(1).max(100)

// Metrics POST /devices/{id}/readings accepts (the device must report it).
export const SIMULATED_METRICS = ['temperature', 'humidity', 'motion', 'battery']

// Demo tools › Simulate a reading. Mirrors SimulateReadingRequest (@NotBlank metric, @NotNull value).
export const simulateReadingFormSchema = z
  .object({
    metric: z.enum(SIMULATED_METRICS, { error: 'Pick a metric.' }),
    value: z
      .string()
      .trim()
      .min(1, { error: 'Enter a value.' })
      .transform(Number)
      .refine(Number.isFinite, { error: 'Enter a number.' }),
  })
  .refine(({ metric, value }) => metric !== 'motion' || value === 0 || value === 1, {
    error: 'Motion is 1 (detected) or 0 (clear).',
    path: ['value'],
  })

// Demo tools › Force fault. Mirrors FaultRequest (@Size(max=120) reason, optional).
export const faultFormSchema = z.object({
  reason: z.string().trim().max(120, { error: 'Use 120 characters or fewer.' }),
})
