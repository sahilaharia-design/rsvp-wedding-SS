// What each celebration's game is called and what the guest has to do.
// Sakshi's guests are the gharatis, Dr. Sahil's the baraatis.
import { useLang } from '@/contexts/Language'
import type { EventId } from '@/lib/events'
import { useSide } from '@/lib/side'

export function useGameCopy() {
  const { t } = useLang()
  const side = useSide()
  const bySide = <T,>(bride: T, groom: T, all: T) => (side === 'bride' ? bride : side === 'groom' ? groom : all)
  return {
    bloom: { event: t.exEvMehndi, goal: t.pkGoal1, hype: t.pkHype1 },
    promise: { event: t.pkSangeet, goal: t.pkGoal2, hype: t.pkHype2 },
    romance: { event: t.exEvHaldi, goal: t.pkGoal3, hype: t.pkHype3 },
    legacy: { event: t.exEvWedding, goal: bySide(t.pkGoal4Bride, t.pkGoal4, t.pkGoal4All), hype: t.pkHype4 },
  } satisfies Record<EventId, { event: string; goal: string; hype: string }>
}
