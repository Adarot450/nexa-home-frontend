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
