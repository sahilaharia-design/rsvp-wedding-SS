// Something in the hand when a guest taps in a game. Android phones vibrate.
// Apple gives web pages no vibration: the hidden switch below ticks on iOS
// 17.4 to 26.4 only, and newer iPhones stay silent (the tap spark covers them).

// Milliseconds: on, off, on, ...
const PATTERNS = {
  tap: 14,
  warm: 30,
  near: [30, 40, 30],
  flip: [14, 50, 34],
  good: [26, 50, 44],
  miss: [80, 60, 80],
  win: [30, 50, 30, 50, 30, 80, 140],
}

let tick: HTMLLabelElement | null = null

// Call from inside a tap, or after the guest's first one.
export function buzz(kind: keyof typeof PATTERNS | number[] = 'tap') {
  try {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(Array.isArray(kind) ? kind : PATTERNS[kind])
      return
    }
    if (!tick) {
      tick = document.createElement('label')
      const box = document.createElement('input')
      box.type = 'checkbox'
      box.setAttribute('switch', '')
      tick.appendChild(box)
      tick.style.display = 'none'
      tick.setAttribute('aria-hidden', 'true')
      document.head.appendChild(tick)
    }
    tick.click()
  } catch { /* a buzz is never worth breaking a game for */ }
}

// A ring of sparks under the finger, on every phone. Put on a game's root as
// onPointerDownCapture.
export function spark(e: { clientX: number; clientY: number; target: EventTarget }) {
  if (!(e.target as Element).closest('button')) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const dot = document.createElement('span')
  dot.className = 'tap-spark'
  dot.setAttribute('aria-hidden', 'true')
  dot.style.left = `${e.clientX}px`
  dot.style.top = `${e.clientY}px`
  document.body.appendChild(dot)
  setTimeout(() => dot.remove(), 550)
}
