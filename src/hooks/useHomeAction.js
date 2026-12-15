import { useCallback, useState } from 'react'

// Runs one dashboard action at a time (acknowledge, run scene, turn off…).
// While it runs, `busy` is true so buttons can disable. A failure becomes `failure`
// ({ title, message, code }) for a toast (an error may carry its own `title`); success calls `onDone` (e.g. reload the data).

const TITLES = {
  ACCESS_DENIED: 'Access denied',
  FORBIDDEN: 'Not allowed',
  DEVICE_UNAVAILABLE: 'Device unavailable',
}

export function useHomeAction(onDone) {
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState(null)

  const run = useCallback(
    async (action) => {
      setBusy(true)
      setFailure(null)
      try {
        await action()
      } catch (error) {
        setFailure({
          title: error.title ?? TITLES[error.code] ?? 'That didn’t work',
          message: error.message,
          code: error.code,
        })
      } finally {
        setBusy(false)
        // Reload after failures too: the device may have changed (e.g. went offline).
        onDone()
      }
    },
    [onDone],
  )

  const dismiss = useCallback(() => setFailure(null), [])
  return { run, busy, failure, dismiss }
}
