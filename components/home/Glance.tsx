'use client'

// The whole programme on one card: when, what, where. Each row jumps to
// that celebration's details.
import { useLang } from '@/contexts/Language'
import { DAY_DATES, EVENTS, VENUES } from '@/lib/events'
import { useEventText } from '@/components/home/useEventText'

export default function Glance() {
  const { t } = useLang()
  const text = useEventText()
  const dayLabels = [t.itDay1, t.itDay2]

  return (
    <div className="rounded-3xl bg-paper-light shadow-[0_18px_50px_rgba(0,0,0,0.35)] overflow-hidden text-left">
      {DAY_DATES.map((date, i) => (
        <div key={date} className={i ? 'border-t-4 border-paper' : ''}>
          <p className="px-4 pt-3 pb-1 font-sans font-medium uppercase text-burgundy" style={{ fontSize: '0.7rem', letterSpacing: '0.14em' }}>{dayLabels[i]}</p>
          <ul>
            {EVENTS.filter((e) => e.date === date).map((e) => {
              const x = text(e)
              return (
                <li key={e.id} className="border-t border-thread-border/40 first:border-t-0">
                  <a href={`#ev-${e.id}`} className="flex items-center gap-3 px-4 py-2.5 min-h-[58px] hover:bg-paper transition-colors">
                    <span className={`w-[6.1rem] flex-shrink-0 font-sans leading-tight ${x.timeKnown ? 'text-ink font-medium' : 'text-stone'}`} style={{ fontSize: '0.8rem' }}>{x.time}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-serif text-ink leading-tight" style={{ fontSize: '1.12rem' }}>{x.name}</span>
                      <span className="block font-sans text-stone/80 truncate" style={{ fontSize: '0.76rem' }}>{VENUES[e.venue].short}</span>
                    </span>
                    <span aria-hidden="true" className="text-gold" style={{ fontSize: '1.3rem' }}>&rsaquo;</span>
                  </a>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}
