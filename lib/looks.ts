// Colour world of each celebration, shared by the story and the cards.
import type { EventId } from '@/lib/events'

export const LOOK: Record<EventId, { background: string; dark: boolean }> = {
  bloom: { background: 'linear-gradient(150deg,#0f4a3f,#3f7d4c 55%,#9bb26a)', dark: true },
  promise: { background: 'linear-gradient(150deg,#141f4a,#5b1f6e 55%,#b0124e)', dark: true },
  romance: { background: 'linear-gradient(150deg,#c40c63,#ff3d84 50%,#ff8a1f)', dark: true },
  legacy: { background: 'linear-gradient(150deg,#fff6dd,#f0d596 55%,#d2a551)', dark: false },
}
