import { useEffect } from 'react'

// Closes a popover: calls `onDismiss` on a pointer press outside `ref` or on Escape,
// while `open` is true. Pass a stable `onDismiss` (useCallback) to avoid re-subscribing.
export function useDismiss(ref, open, onDismiss) {
  useEffect(() => {
    if (!open) return
    function onPointerDown(event) {
      if (!ref.current?.contains(event.target)) onDismiss()
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') onDismiss()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [ref, open, onDismiss])
}
