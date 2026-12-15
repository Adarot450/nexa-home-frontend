import { z } from 'zod'
import { deviceStatusSchema } from './home.js'
import { stepSchema } from './scenes.js'

// Rule editor form. Mirrors RuleRequest (@NotBlank name, @NotNull trigger, @NotEmpty actions,
// @PositiveOrZero cooldownSeconds) and RuleService.validateRequest (which fields each trigger and
// condition type needs). Number inputs hold text; these parse it. 60 characters is our cap on
// the name, as for scenes. Actions are scene steps (same devices, actions and ranges).

const operator = z.enum(['GREATER_THAN', 'LESS_THAN', 'EQUALS'])
const pickDevice = z.string().min(1, { error: 'Pick a device.' })
const pickSensor = z.string().min(1, { error: 'Pick a sensor.' })
const pickMetric = z.string().min(1, { error: 'Pick a metric.' })

const number = (missing) =>
  z
    .string()
    .trim()
    .min(1, { error: missing })
    .transform((value) => Number(value.replace(/,/g, '')))
    .refine(Number.isFinite, { error: 'Enter a number.' })

const wholeSeconds = (missing, minimum) =>
  number(missing).refine((value) => Number.isInteger(value) && value >= minimum, {
    error: minimum === 0 ? 'Use whole seconds, 0 or more.' : 'Use whole seconds, 1 or more.',
  })

const time = (missing) =>
  z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, { error: (issue) => (issue.input ? 'Use HH:mm, e.g. 22:30.' : missing) })

const triggerSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('SENSOR'),
    deviceId: pickSensor,
    metric: pickMetric,
    operator,
    threshold: number('Enter a threshold.'),
  }),
  z.object({
    type: z.literal('TIME'),
    time: time('Enter a time.'),
    days: z.array(z.string()),
  }),
  z.object({ type: z.literal('DEVICE_EVENT'), deviceId: pickDevice, status: deviceStatusSchema }),
])

const conditionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('STATE'), deviceId: pickDevice, metric: pickMetric, operator, value: number('Enter a value.') }),
  z.object({ type: z.literal('HEALTHY'), deviceId: pickDevice }),
  z.object({ type: z.literal('TIME_RANGE'), fromTime: time('Enter a start time.'), toTime: time('Enter an end time.') }),
  z.object({
    type: z.literal('RECENT_MOTION'),
    deviceId: pickSensor,
    expectRecent: z.boolean(),
    windowSeconds: wholeSeconds('Enter the seconds.', 1),
  }),
  z.object({ type: z.literal('TOTAL_POWER'), operator, value: number('Enter watts.') }),
])

export const ruleFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { error: 'Name the rule.' })
    .max(60, { error: 'Use 60 characters or fewer.' }),
  enabled: z.boolean(),
  cooldown: wholeSeconds('Enter a cooldown (0 for none).', 0),
  trigger: triggerSchema,
  conditions: z.array(conditionSchema),
  actions: z.array(stepSchema).min(1, { error: 'Add at least one action.' }),
})

// The first message under a list or object field, keyed by the next path step:
// errorsUnder(error, 'actions') → { 0: '…' }, errorsUnder(error, 'trigger') → { threshold: '…' }.
export function errorsUnder(zodError, field) {
  const errors = {}
  for (const issue of zodError.issues) {
    const [first, second] = issue.path
    if (first === field && second !== undefined && !(second in errors)) errors[second] = issue.message
  }
  return errors
}

// The `:ruleId` URL param. It is only matched against the household's own rules and encoded
// in request paths; this just rejects junk before it gets that far.
export const ruleIdParamSchema = z.string().trim().min(1).max(100)
