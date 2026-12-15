import { useEffect, useRef, useState } from 'react'
import { getToken } from '../lib/auth.js'
import { connectFollowFeed } from '../lib/liveFeed.js'

// My subscriptions' own live connection (lib/liveFeed.js connectFollowFeed): readings of the
// devices the user follows, from every household, and device status changes of `homeIds`
// (joined with ",", a stable key). Opened by the page and closed when it unmounts or the
// households change. Calls `onEvent` with `reading`, `device` and `reconnected` events;
// returns the connection status ('connecting' | 'live' | 'reconnecting').
export function useFollowFeed(userId, homeIds, onEvent) {
  const handler = useRef(onEvent)
  useEffect(() => {
    handler.current = onEvent
  })

  const key = userId ? `${userId}:${homeIds}` : null
  const [connection, setConnection] = useState({ key: null, status: 'connecting' })

  useEffect(() => {
    if (!key) return
    return connectFollowFeed(userId, homeIds ? homeIds.split(',') : [], getToken(), {
      onEvent: (event) => handler.current(event),
      onStatus: (status) => setConnection({ key, status }),
    })
  }, [key, userId, homeIds])

  // A status from a previous connection doesn't count.
  return connection.key === key ? connection.status : 'connecting'
}
