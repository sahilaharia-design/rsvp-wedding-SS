'use client'

// "What's waiting for you": one playable teaser per celebration, swiped like
// stories on a phone and laid out two-up on wider screens. Playing all four
// earns a shareable baraati pass.
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useLang, themesStrings } from '@/contexts/Language'
import { EVENTS, type EventId } from '@/lib/events'
import { LOOK } from '@/lib/looks'
import { downloadCalendar } from '@/lib/calendar'
import { useEventText } from '@/components/home/useEventText'
import Party from '@/components/fx/Party'
import { DanceFloor, HaldiCards, HennaHunt, NightLamps } from '@/components/peek/games'

const GAMES = { bloom: HennaHunt, promise: DanceFloor, romance: HaldiCards, legacy: NightLamps }

export function usePeekCopy() {
  const { t } = useLang()
  return {
    bloom: { title: t.pkMehndiTitle, line: t.pkMehndiLine, short: t.pkHenna, teaser: t.pkTeaser1 },
    promise: { title: t.pkSangeetTitle, line: t.pkSangeetLine, short: t.pkSangeet, teaser: t.pkTeaser2 },
    romance: { title: t.pkHaldiTitle, line: t.pkHaldiLine, short: t.pkGames, teaser: t.pkTeaser3 },
    legacy: { title: t.pkWedTitle, line: t.pkWedLine, short: t.pkNight, teaser: t.pkTeaser4 },
  } satisfies Record<EventId, { title: string; line: string; short: string; teaser: string }>
}

/** The four round "stories" under the Play button: what is in it for you. */
export function PeekBubbles({ peeked, onPeek }: { peeked: EventId[]; onPeek: (id: EventId) => void }) {
  const copy = usePeekCopy()
  const text = useEventText()
  return (
    <ul className="grid grid-cols-4 gap-1 max-w-[420px] mx-auto">
      {EVENTS.map((e, i) => {
        const done = peeked.includes(e.id)
        return (
          <motion.li key={e.id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.7 + i * 0.12 }}>
            <button type="button" onClick={() => onPeek(e.id)} className="w-full flex flex-col items-center gap-1.5 touch-manipulation">
              <span className="relative block w-[66px] h-[66px] rounded-full p-[3px]" style={{ background: done ? '#ffd84d' : 'conic-gradient(#ffd84d,#fff,#ffd84d,#fff,#ffd84d)' }}>
                <span className="relative block w-full h-full rounded-full overflow-hidden border-2 border-white">
                  <Image src={`/artwork/${text(e).chapter.art}`} alt="" fill sizes="66px" className="object-cover" />
                </span>
                <span aria-hidden="true" className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-white shadow flex items-center justify-center" style={{ fontSize: '0.95rem' }}>
                  {done ? '✓' : LOOK[e.id].stickers[0]}
                </span>
              </span>
              <span className="font-sans font-semibold text-white leading-tight text-center whitespace-nowrap" style={{ fontSize: '0.66rem' }}>{copy[e.id].short}</span>
            </button>
          </motion.li>
        )
      })}
    </ul>
  )
}

interface Props {
  peeked: EventId[]
  onDone: (id: EventId) => void
  /** Set when a bubble in the hero is tapped. */
  focus: { id: EventId; n: number } | null
}

export default function SneakPeek({ peeked, onDone, focus }: Props) {
  const { t, lang } = useLang()
  const text = useEventText()
  const copy = usePeekCopy()
  const tt = themesStrings[lang]
  const rail = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const [copied, setCopied] = useState(false)

  const show = (i: number, behavior: ScrollBehavior = 'smooth') => {
    const el = rail.current
    const card = el?.children[i] as HTMLElement | undefined
    if (el && card) el.scrollTo({ left: card.offsetLeft - (el.clientWidth - card.clientWidth) / 2, behavior })
  }

  useEffect(() => {
    if (!focus) return
    const i = EVENTS.findIndex((e) => e.id === focus.id)
    show(i, 'instant')
    // Land with the whole card on screen, just under the header.
    const card = rail.current?.children[i] as HTMLElement | undefined
    const wide = window.matchMedia('(min-width: 768px)').matches
    ;(wide ? card : rail.current)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [focus])

  const onScroll = () => {
    const el = rail.current
    const card = el?.firstElementChild as HTMLElement | null
    if (el && card) setActive(Math.min(3, Math.round(el.scrollLeft / (card.clientWidth + 12))))
  }

  const share = async () => {
    const data = { title: '#SakshiKoMilaKinara', text: t.pkShareText, url: window.location.origin + window.location.pathname }
    try {
      if (navigator.share) await navigator.share(data)
      else { await navigator.clipboard.writeText(`${data.text} ${data.url}`); setCopied(true) }
    } catch { /* the guest closed the share sheet */ }
  }

  return (
    <section id="peek" className="scroll-mt-12 py-8" style={{ background: 'linear-gradient(180deg,#2a0620,#14072e)' }}>
      <div className="max-w-5xl mx-auto">
        <div className="px-5 md:px-8">
          <h2 className="font-serif italic text-white leading-tight" style={{ fontSize: 'clamp(2rem, 8.5vw, 3rem)' }}>{t.pkHeading}</h2>
          <p className="font-sans text-white/80 mt-1" style={{ fontSize: '0.92rem' }}>{t.pkSub}</p>
          <div className="flex items-center justify-between mt-3">
            <div className="flex gap-1.5">
              {EVENTS.map((e, i) => (
                <button key={e.id} type="button" onClick={() => show(i)} aria-label={copy[e.id].short}
                  className={`md:pointer-events-none h-2.5 rounded-full transition-all ${i === active ? 'w-8' : 'w-2.5'}`}
                  style={{ background: peeked.includes(e.id) ? '#ffd84d' : i === active ? '#fff' : 'rgba(255,255,255,0.35)' }} />
              ))}
            </div>
            <p className="font-sans font-semibold text-[#ffd84d]" aria-live="polite" style={{ fontSize: '0.82rem' }}>{t.pkProgress.replace('{n}', String(peeked.length))}</p>
          </div>
        </div>

        <div ref={rail} onScroll={onScroll}
          className="relative mt-4 scroll-mt-[102px] flex gap-3 overflow-x-auto snap-x snap-mandatory px-[7%] pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-8">
          {EVENTS.map((e, i) => {
            const Game = GAMES[e.id]
            const x = text(e)
            const done = peeked.includes(e.id)
            return (
              <article key={e.id} className="relative shrink-0 w-full md:w-auto snap-center rounded-[28px] overflow-hidden text-white text-center md:scroll-mt-16 flex flex-col px-4 pt-4 pb-3 shadow-2xl" style={{ background: LOOK[e.id].background }}>
                <div aria-hidden="true" className="sunburst" />
                <Party theme={e.id} rain={4} />
                <div className="relative">
                  <p className="font-sans font-semibold uppercase" style={{ fontSize: '0.7rem', letterSpacing: '0.18em' }}>{x.name}{done ? ' · ✓' : ''}</p>
                  <h3 className="font-serif italic leading-[1.05] mt-1" style={{ fontSize: 'clamp(1.9rem, 8.5vw, 2.2rem)', textShadow: '0 3px 0 rgba(0,0,0,0.25)' }}>{copy[e.id].title}</h3>
                  <p className="font-sans leading-snug mt-1.5 text-balance" style={{ fontSize: '0.9rem' }}>{copy[e.id].line}</p>
                </div>
                <div className="relative flex-1 flex items-center justify-center mt-3">
                  <Game onDone={() => onDone(e.id)} />
                </div>
                <div className="relative flex items-center justify-between gap-2 mt-3 pt-3 border-t border-white/30">
                  <p className="font-sans text-left leading-tight" style={{ fontSize: '0.76rem' }}>
                    {tt.dow[e.date]}<br /><span className="font-bold" style={{ fontSize: '0.95rem' }}>{x.time}</span>
                  </p>
                  {i < 3 ? (
                    <button type="button" onClick={() => show(i + 1)} className="md:hidden min-h-[44px] rounded-full border-2 border-white font-sans font-bold px-4" style={{ fontSize: '0.82rem' }}>
                      {t.pkNext} &rarr;
                    </button>
                  ) : (
                    <button type="button" onClick={() => downloadCalendar(e.id)} className="min-h-[44px] rounded-full border-2 border-white font-sans font-bold px-4" style={{ fontSize: '0.78rem' }}>
                      {t.scAddCal}
                    </button>
                  )}
                </div>
              </article>
            )
          })}
        </div>

        {peeked.length === EVENTS.length && (
          <motion.div initial={{ scale: 0.7, rotate: -5, opacity: 0 }} whileInView={{ scale: 1, rotate: -1.5, opacity: 1 }} viewport={{ once: true }} transition={{ type: 'spring', stiffness: 180, damping: 12 }}
            className="relative mx-5 md:mx-auto md:max-w-md mt-5 rounded-3xl overflow-hidden text-center px-5 py-6 text-burgundy shadow-2xl"
            style={{ background: 'linear-gradient(135deg,#fff1b8,#ffd84d 55%,#ffb000)' }}>
            <Party theme="party" rain={0} cannons />
            <div className="relative">
              <p className="font-sans font-bold uppercase" style={{ fontSize: '0.72rem', letterSpacing: '0.24em' }}>&#127903; {t.pkPassTitle}</p>
              <p className="font-display leading-none mt-2" style={{ fontSize: '2.1rem' }}>#SakshiKoMilaKinara</p>
              <p className="font-sans mt-2" style={{ fontSize: '0.92rem' }}>{t.pkPassBody}</p>
              <p className="font-sans font-semibold border-y border-dashed border-burgundy/50 py-2 mt-3" style={{ fontSize: '0.84rem' }}>20 &ndash; 21 January 2027 &middot; Pitampura, Delhi</p>
              <div className="grid grid-cols-2 gap-2 mt-3">
                <button type="button" onClick={share} className="min-h-[46px] rounded-full bg-burgundy text-white font-sans font-bold px-2" style={{ fontSize: '0.8rem' }}>{copied ? t.pkCopied : t.pkShare}</button>
                <button type="button" onClick={() => downloadCalendar()} className="min-h-[46px] rounded-full bg-white font-sans font-bold px-2" style={{ fontSize: '0.8rem' }}>{t.scAddCal}</button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  )
}
