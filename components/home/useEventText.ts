// Translated name, time and dress code for each celebration.
import { useLang, themesStrings } from '@/contexts/Language'
import { useThemeChapters } from '@/lib/useThemeChapters'
import type { WeddingEvent } from '@/lib/events'
import weddingContent from '@/content/wedding-content.json'
import { useSide } from '@/lib/side'

export function useEventText() {
  const { t, lang } = useLang()
  const tt = themesStrings[lang]
  const side = useSide()
  // Only the groom's side gathers for the procession.
  const flows = { scBaraat: side === 'groom' ? t.scBaraat : side === 'bride' ? t.scWelcome : t.scBaraatAll }
  const chapters = useThemeChapters()
  const names = { bloom: t.exEvMehndi, promise: t.exEvEngage, romance: t.exEvHaldi, legacy: t.exEvWedding }

  return (e: WeddingEvent) => {
    const chapter = chapters.find((c) => c.id === e.id)!
    const dress = chapter.dressCode
      ?? [chapter.women && `${tt.women}: ${chapter.women}`, chapter.men && `${tt.men}: ${chapter.men}`].filter(Boolean).join(' · ')
    return {
      chapter,
      title: weddingContent.chapters.find((c) => c.id === e.id)!.title,
      name: names[e.id],
      time: t[e.time],
      flow: e.flow ? flows[e.flow] : null,
      dressLabel: tt.dressCode,
      dress,
    }
  }
}
