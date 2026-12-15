import { z } from 'zod'
import { SETPOINT } from '../lib/devices.js'

// Scene editor form. Mirrors SceneRequest(@NotBlank name, @NotEmpty steps) and
// StepRequest(@NotBlank deviceId, @NotNull action, settingKey, settingValue). Brightness (0–100)
// and setpoint (16–30 °C) ranges are the device adapters' own rules. 60 characters is our cap,
// the same as device and room names.
// `op` is the step's action as the editor picks it: ON, OFF, SET_BRIGHTNESS or SET_SETPOINT.

const deviceId = z.string().min(1, { error: 'Pick a device.' })

export const stepSchema = z.discriminatedUnion('op', [
  z.object({ op: z.literal('ON'), deviceId }),
  z.object({ op: z.literal('OFF'), deviceId }),
  z.object({
    op: z.literal('SET_BRIGHTNESS'),
    deviceId,
    value: z.number().int().min(0).max(100, { error: 'Brightness is 0–100%.' }),
  }),
  z.object({
    op: z.literal('SET_SETPOINT'),
    deviceId,
    value: z.number().min(SETPOINT.min).max(SETPOINT.max, { error: 'Setpoint is 16–30 °C.' }),
  }),
])

export const sceneFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: 'Name the scene.' })
    .max(60, { error: 'Use 60 characters or fewer.' }),
  steps: z.array(stepSchema).min(1, { error: 'Add at least one step.' }),
})

// Per-step errors ({ [index]: message }), which toFieldErrors folds into `steps`.
export function stepErrors(zodError) {
  const errors = {}
  for (const issue of zodError.issues) {
    const [field, index] = issue.path
    if (field === 'steps' && typeof index === 'number' && !(index in errors)) errors[index] = issue.message
  }
  return errors
}
