'use client'

// On a phone, "back" (the button or the edge swipe) is how people close a
// popup. While one is open it gets its own history entry, so back closes the
// popup instead of leaving the site.
import { useEffect, useRef } from 'react'

export function useBackToClose(open: boolean, close: () => void) {
  const closeRef = useRef(close)
  useEffect(() => { closeRef.current = close })

  useEffect(() => {
    if (!open) return
    const mode = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    window.history.pushState({ ssPopup: true }, '')
    const onPop = () => closeRef.current()
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      const restore = () => { window.history.scrollRestoration = mode }
      // Closed by a button: drop the entry we added.
      if (window.history.state?.ssPopup) {
        window.addEventListener('popstate', restore, { once: true })
        window.history.back()
      } else restore()
    }
  }, [open])
}
