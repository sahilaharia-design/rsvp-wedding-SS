// Translated name, time and dress code for each celebration.
import { useLang, themesStrings } from '@/contexts/Language'
import { useThemeChapters } from '@/lib/useThemeChapters'
import type { WeddingEvent } from '@/lib/events'
import weddingContent from '@/content/wedding-content.json'

export function useEventText() {
  const { t, lang } = useLang()
  const tt = themesStrings[lang]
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
      time: e.time ? t[e.time] : e.readyByFive ? t.scReady : t.itSoon,
      timeKnown: Boolean(e.time),
      dressLabel: tt.dressCode,
      dress,
    }
  }
}
