import { useEffect, useRef, useState } from 'react'
import { getToken } from '../lib/auth.js'
import { connectHomeFeed, createEventBus } from '../lib/liveFeed.js'

// The live connection for the current household, owned by RootLayout.
// Returns { feed, status }: `feed` is a stable event bus passed to pages (outlet context),
// who listen with useLiveEvents; `status` drives the top bar's connection pill.
// Switching household closes the old connection and opens a new one.
export function useHomeFeed(householdId) {
  const [feed] = useState(createEventBus)
  const [connection, setConnection] = useState({ householdId: null, status: 'connecting' })

  useEffect(() => {
    if (!householdId) return
    return connectHomeFeed(householdId, getToken(), {
      onEvent: feed.emit,
      onStatus: (status) => setConnection({ householdId, status }),
    })
  }, [householdId, feed])

  // A status from the previous household's connection doesn't count.
  const status = connection.householdId === householdId ? connection.status : 'connecting'
  return { feed, status }
}

// Calls `onEvent` for every live event (see lib/liveFeed.js).
// `onEvent` can change on every render; the subscription stays the same.
export function useLiveEvents(feed, onEvent) {
  const handler = useRef(onEvent)
  useEffect(() => {
    handler.current = onEvent
  })

  useEffect(() => {
    if (!feed) return
    return feed.subscribe((event) => handler.current(event))
  }, [feed])
}
