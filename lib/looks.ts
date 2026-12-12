// Colour world of each celebration, shared by the story and the cards.
import type { EventId } from '@/lib/events'

export const LOOK: Record<EventId, { background: string; dark: boolean; stickers: string[] }> = {
  bloom: { background: 'linear-gradient(150deg,#06604a,#21a35d 55%,#b7d63f)', dark: true, stickers: ['🌿', '✋', '🌸', '💚'] },
  promise: { background: 'linear-gradient(150deg,#1d1470,#7a22c9 52%,#ff2e93)', dark: true, stickers: ['🥂', '💍', '✨', '🪩'] },
  romance: { background: 'linear-gradient(150deg,#e0106f,#ff4d7d 45%,#ffb000)', dark: true, stickers: ['🌼', '💛', '☀️', '🌸'] },
  legacy: { background: 'linear-gradient(150deg,#7d0727,#d6153f 55%,#ff9a1f)', dark: true, stickers: ['🥁', '🐎', '🎆', '💐'] },
}
