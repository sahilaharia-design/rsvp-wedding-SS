// What each celebration's game is called and what the guest has to do.
import { useLang } from '@/contexts/Language'
import type { EventId } from '@/lib/events'

export function useGameCopy() {
  const { t } = useLang()
  return {
    bloom: { event: t.exEvMehndi, goal: t.pkGoal1, hype: t.pkHype1 },
    promise: { event: t.pkSangeet, goal: t.pkGoal2, hype: t.pkHype2 },
    romance: { event: t.exEvHaldi, goal: t.pkGoal3, hype: t.pkHype3 },
    legacy: { event: t.exEvWedding, goal: t.pkGoal4, hype: t.pkHype4 },
  } satisfies Record<EventId, { event: string; goal: string; hype: string }>
}
