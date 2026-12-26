// Whose guest this is, kept on their device so sakshisahil.com opens on their
// own page next time. app/layout.tsx reads the same key before first paint.
import type { Audience } from '@/lib/audience'

const SAVED_SIDE_KEY = 'ss-side'

export function saveSide(side: Audience) {
  try { localStorage.setItem(SAVED_SIDE_KEY, side) } catch { /* storage blocked */ }
}

export function clearSide() {
  try { localStorage.removeItem(SAVED_SIDE_KEY) } catch { /* storage blocked */ }
}
