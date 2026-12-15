import { Client } from '@stomp/stompjs'
import { alertSchema, deviceSchema, sensorReadingSchema } from '../schemas/home.js'

// Live pushes over STOMP (plain WebSocket, no SockJS). connectHomeFeed() is one home's
// /topic/homes/{homeId}/devices, /readings and /alerts topics; connectFollowFeed() is
// My subscriptions' feed (see below).
//
// Each connects at once, reconnects by itself, and returns a disconnect function.
// `onEvent` gets:
//   { type: 'device', device }       a DeviceDto after any device change
//   { type: 'reading', reading }     a sensor reading ({ deviceId, metric, value, homeId?, timestamp? })
//   { type: 'alert', alert }         an AlertDto when raised, escalated or resolved
//   { type: 'reconnected' }          back after a drop: pushes may have been missed, so refetch
// `onStatus` gets 'connecting' | 'live' | 'reconnecting'.
// Payloads are checked with Zod; one that doesn't match is dropped.

export const WS_URL = import.meta.env.VITE_WS_URL ?? 'ws://localhost:8080/ws'

const RECONNECT_DELAY_MS = 3000

const HOME_TOPICS = [
  { channel: 'devices', schema: deviceSchema, toEvent: (device) => ({ type: 'device', device }) },
  { channel: 'readings', schema: sensorReadingSchema, toEvent: (reading) => ({ type: 'reading', reading }) },
  { channel: 'alerts', schema: alertSchema, toEvent: (alert) => ({ type: 'alert', alert }) },
]

function parseBody(body, schema) {
  try {
    const parsed = schema.safeParse(JSON.parse(body))
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}

// One STOMP connection subscribed to `topics` ([{ destination, schema, toEvent }]).
// Shared by the home feed and the followed-devices feed; same events and statuses.
function connectTopics(topics, token, { onEvent, onStatus }) {
  let status = 'connecting'
  let connectedBefore = false
  let closed = false
  const setStatus = (next) => {
    // After disconnect, a late close event must not overwrite a newer connection's status.
    if (closed || next === status) return
    status = next
    onStatus(next)
  }

  const client = new Client({
    brokerURL: WS_URL,
    // The backend doesn't check this yet; sent so the socket is ready when it does.
    connectHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    reconnectDelay: RECONNECT_DELAY_MS,
    heartbeatIncoming: 10_000,
    heartbeatOutgoing: 10_000,
    onConnect: () => {
      for (const { destination, schema, toEvent } of topics) {
        client.subscribe(destination, (message) => {
          const payload = parseBody(message.body, schema)
          if (payload && !closed) onEvent(toEvent(payload))
        })
      }
      setStatus('live')
      if (connectedBefore) onEvent({ type: 'reconnected' })
      connectedBefore = true
    },
    onWebSocketClose: () => setStatus(connectedBefore ? 'reconnecting' : 'connecting'),
    onStompError: () => setStatus('reconnecting'),
  })
  client.activate()
  return () => {
    closed = true
    client.deactivate()
  }
}

export function connectHomeFeed(homeId, token, handlers) {
  const topics = HOME_TOPICS.map(({ channel, ...topic }) => ({
    ...topic,
    destination: `/topic/homes/${homeId}/${channel}`,
  }))
  return connectTopics(topics, token, handlers)
}

// My subscriptions: the readings of the devices this user follows, from every household
// (/topic/users/{userId}/readings), plus device status changes of each household in `homeIds`.
// Same events as the home feed, without alerts.
export function connectFollowFeed(userId, homeIds, token, handlers) {
  const topics = [
    {
      destination: `/topic/users/${userId}/readings`,
      schema: sensorReadingSchema,
      toEvent: (reading) => ({ type: 'reading', reading }),
    },
    ...homeIds.map((homeId) => ({
      destination: `/topic/homes/${homeId}/devices`,
      schema: deviceSchema,
      toEvent: (device) => ({ type: 'device', device }),
    })),
  ]
  return connectTopics(topics, token, handlers)
}

// A tiny pub/sub that pages listen on (via useLiveEvents). The app shell keeps one for the
// whole session and pipes the current household's events into it.
export function createEventBus() {
  const listeners = new Set()
  return {
    emit: (event) => listeners.forEach((listener) => listener(event)),
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}
