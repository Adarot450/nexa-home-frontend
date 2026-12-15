import { z } from 'zod'
import { householdIdSchema } from './auth.js'

// Responses the pages read: floors/rooms/devices, alerts, scenes, command history,
// energy and the household's members (for a guest's own permissions).
// Shapes follow ../nexa-home-backend/docs/api.md and the backend DTOs.

export const deviceKindSchema = z.enum(['LIGHT', 'CLIMATE', 'POWER', 'SENSOR'])
export const deviceStatusSchema = z.enum(['ONLINE', 'OFF', 'FAULT', 'OFFLINE'])

// `readings` keys depend on the kind (brightness, setpoint, temperature, humidity,
// motion, battery, on, powerW). An OFFLINE device has none.
export const deviceSchema = z.object({
  id: z.string(),
  homeId: z.string(),
  name: z.string(),
  vendor: z.string(),
  vendorName: z.string(),
  kind: deviceKindSchema,
  roomId: z.string().nullable(),
  status: deviceStatusSchema,
  statusMessage: z.string().nullable(),
  powerWatts: z.number(),
  readings: z.record(z.string(), z.union([z.number(), z.boolean(), z.string()])).default({}),
})

export const devicesSchema = z.array(deviceSchema)

// A device group in a room; a device is in at most one group of its room. A subgroup has the id of
// the group it sits in (same room) as `parentGroupId`; null for a group directly in the room.
export const groupSchema = z.object({
  id: z.string(),
  name: z.string(),
  deviceIds: z.array(z.string()),
  parentGroupId: z.string().nullable().default(null),
})

// GET /homes/{homeId}/floors → the topology only: floors → rooms → groups, no devices or watts.
// lib/floors.js joins it with GET /homes/{homeId}/devices into the tree the pages use.
export const topologyRoomSchema = z.object({
  id: z.string(),
  name: z.string(),
  groups: z.array(groupSchema).default([]),
})

export const topologyFloorSchema = z.object({
  id: z.string(),
  name: z.string(),
  rooms: z.array(topologyRoomSchema),
})

export const topologySchema = z.array(topologyFloorSchema)

export const alertSchema = z.object({
  id: z.string(),
  deviceId: z.string().nullable(),
  severity: z.enum(['INFO', 'WARNING', 'CRITICAL']),
  message: z.string(),
  createdAt: z.string(),
  escalated: z.boolean(),
  acknowledged: z.boolean(),
  // acknowledgedBy / resolvedBy are user ids, or "system" when the backend closed the alert
  // itself (the device came back from FAULT or OFFLINE).
  acknowledgedBy: z.string().nullable(),
  resolved: z.boolean(),
  resolvedBy: z.string().nullish(),
  resolvedAt: z.string().nullish(),
})
export const alertsSchema = z.array(alertSchema)

// GET /notifications → the caller's own, across all their households, newest first.
// Only critical alerts notify (owners first, every member once escalated).
export const notificationSchema = z.object({
  id: z.string(),
  homeId: z.string(),
  alertId: z.string().nullable(),
  message: z.string(),
  createdAt: z.string(),
  read: z.boolean(),
})
export const notificationsSchema = z.array(notificationSchema)

// A scene's step, in run order. SET steps carry settingKey (brightness | setpoint) and
// settingValue as a string ("20", "23.5").
export const sceneStepSchema = z.object({
  deviceId: z.string(),
  action: z.enum(['ON', 'OFF', 'SET']),
  settingKey: z.string().nullable(),
  settingValue: z.string().nullable(),
})

// GET /homes/{homeId}/scenes, and the response of POST. `steps` is the count only.
export const sceneSchema = z.object({
  id: z.string(),
  name: z.string(),
  steps: z.number(),
})
export const scenesSchema = z.array(sceneSchema)

// GET /homes/{homeId}/scenes/{sceneId}: here `steps` is the steps themselves, in run order.
export const sceneDetailSchema = z.object({
  id: z.string(),
  name: z.string(),
  steps: z.array(sceneStepSchema),
})

// GET /homes/{homeId}/history → the undo stack, newest first (at most 50). `command` is the
// backend's description of it (see describeCommand in lib/history.js).
export const commandsSchema = z.array(
  z.object({
    command: z.string(),
    userId: z.string(),
    at: z.string(),
  }),
)

// POST /homes/{homeId}/undo → `undone` false when there was nothing to undo; `command` says what was.
export const undoResponseSchema = z.object({ undone: z.boolean(), command: z.string().nullable() })

export const energyPolicySchema = z.object({ active: z.string(), available: z.array(z.string()) })

// GET /homes/{homeId}/energy/daily?days=N → oldest first, ending today.
export const dailyEnergySchema = z.array(
  z.object({ date: z.string(), kwh: z.number(), costEgp: z.number() }),
)

// GET /homes/{homeId}/energy/compare → every policy's estimated day on this home, highest
// consumption first. Savings are against COMFORT. Estimated from rated watts, so it doesn't
// change with what is switched on.
export const energyCompareSchema = z.array(
  z.object({
    policy: z.string(),
    dailyKwh: z.number(),
    dailyCostEgp: z.number(),
    savedKwh: z.number(),
    savedEgp: z.number(),
  }),
)

// Automation rules (GET /homes/{homeId}/rules, and the body of POST/PUT /rules). Fields a
// type doesn't use come back null. `days` are Java DayOfWeek names; empty = every day.
const operatorSchema = z.enum(['GREATER_THAN', 'LESS_THAN', 'EQUALS'])

export const ruleTriggerSchema = z.object({
  type: z.enum(['SENSOR', 'TIME', 'DEVICE_EVENT']),
  deviceId: z.string().nullish(),
  metric: z.string().nullish(),
  operator: operatorSchema.nullish(),
  threshold: z.number().nullish(),
  status: deviceStatusSchema.nullish(),
  time: z.string().nullish(),
  days: z.array(z.string()).default([]),
})

export const ruleConditionSchema = z.object({
  type: z.enum(['STATE', 'HEALTHY', 'TIME_RANGE', 'RECENT_MOTION', 'TOTAL_POWER']),
  deviceId: z.string().nullish(),
  metric: z.string().nullish(),
  operator: operatorSchema.nullish(),
  value: z.number().nullish(),
  fromTime: z.string().nullish(),
  toTime: z.string().nullish(),
  windowSeconds: z.number().nullish(),
  expectRecent: z.boolean().nullish(),
})

export const ruleActionSchema = z.object({
  type: z.enum(['ON', 'OFF', 'SETTING']),
  deviceId: z.string(),
  settingKey: z.string().nullish(),
  settingValue: z.number().nullish(),
})

export const ruleSchema = z.object({
  id: z.string(),
  homeId: z.string(),
  name: z.string(),
  enabled: z.boolean(),
  cooldownSeconds: z.number(),
  trigger: ruleTriggerSchema,
  conditions: z.array(ruleConditionSchema).default([]),
  actions: z.array(ruleActionSchema),
})
export const rulesSchema = z.array(ruleSchema)

// GET /homes/{homeId}/rule-history → rule runs, newest first. `details` lists what each action
// did, "; "-separated, failed ones prefixed "FAILED: ".
export const ruleRunsSchema = z.array(
  z.object({
    ruleId: z.string(),
    ruleName: z.string(),
    cause: z.string().nullable(),
    result: z.enum(['SUCCESS', 'PARTIAL', 'FAILED']),
    details: z.string().nullable(),
    firedAt: z.string(),
  }),
)

export const roleSchema = z.enum(['OWNER', 'MEMBER', 'GUEST'])

// A guest's access. `days` are Java DayOfWeek names (empty = every day); `from`/`to` are HH:mm,
// both null = all day.
export const guestPermissionsSchema = z.object({
  roomIds: z.array(z.string()),
  deviceIds: z.array(z.string()),
  days: z.array(z.string()),
  from: z.string().nullable(),
  to: z.string().nullable(),
})

// GET /households/{id} members, and the response of invite / role / permission changes.
// `permissions` is set for guests only.
export const memberSchema = z.object({
  userId: z.string(),
  name: z.string(),
  email: z.string().optional(),
  role: roleSchema,
  permissions: guestPermissionsSchema.nullable(),
})

// GET /households/{id}
export const householdDetailSchema = z.object({
  id: householdIdSchema,
  name: z.string(),
  members: z.array(memberSchema),
})

// PATCH /households/{id} → { id, name, myRole, memberCount }
export const householdSummarySchema = z.object({
  id: householdIdSchema,
  name: z.string(),
  myRole: roleSchema,
  memberCount: z.number(),
})

// Pushed on /topic/homes/{homeId}/readings (about every 5 s per device), and on
// /topic/users/{userId}/readings for the devices that user follows.
export const sensorReadingSchema = z.object({
  deviceId: z.string(),
  metric: z.string(),
  value: z.number(),
  homeId: z.string().optional(),
  timestamp: z.string().optional(),
})

// GET /vendors → which device kinds each vendor makes (for the Add device modal).
export const vendorCatalogSchema = z.array(
  z.object({
    vendor: z.string(),
    displayName: z.string(),
    kinds: z.array(z.object({ kind: deviceKindSchema, offered: z.boolean() })),
  }),
)

// GET /devices/{id}/history → status changes, newest first (setting changes aren't included).
export const deviceHistorySchema = z.array(
  z.object({ status: deviceStatusSchema, message: z.string().nullable(), changedAt: z.string() }),
)

// GET /subscriptions → the caller's own followed devices. `metric` null = every metric.
export const subscriptionSchema = z.object({
  id: z.string(),
  homeId: z.string(),
  deviceId: z.string(),
  metric: z.string().nullable(),
})
export const subscriptionsSchema = z.array(subscriptionSchema)
