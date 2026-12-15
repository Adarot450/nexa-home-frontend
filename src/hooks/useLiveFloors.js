import { applyDevice, applyReading, upsertAlert } from '../lib/liveUpdates.js'
import { useLiveEvents } from './useHomeFeed.js'

// Merges live pushes into page data that has `floors` (and, if loaded, `alerts`).
// `data`, `reload` and `patch` come from useHouseholdData. A reconnect, or a device the
// page hasn't loaded in that room (new or moved), refetches everything.
export function useLiveFloors(feed, data, reload, patch) {
  useLiveEvents(feed, (event) => {
    if (event.type === 'reconnected') return reload()
    if (event.type === 'reading') return patch((d) => ({ ...d, floors: applyReading(d.floors, event.reading) }))
    if (event.type === 'alert') {
      return patch((d) => (d.alerts ? { ...d, alerts: upsertAlert(d.alerts, event.alert) } : d))
    }
    if (event.type === 'device') {
      const known = data && applyDevice(data.floors, event.device).found
      if (!known) return reload()
      patch((d) => ({ ...d, floors: applyDevice(d.floors, event.device).floors }))
    }
  })
}
