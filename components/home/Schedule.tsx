'use client'

// The four celebrations, day by day. Each starts wrapped; a tap unwraps its
// time, place and dress code. "Show all" opens everything at once.
import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import Party, { type PartyTheme } from '@/components/fx/Party'
import { useGameCopy } from '@/components/peek/copy'
import { LOOK } from '@/lib/looks'
import { useLang } from '@/contexts/Language'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'
import { PALETTE_HEX } from '@/lib/palette'
import { downloadCalendar } from '@/lib/calendar'
import { buzz } from '@/lib/haptic'
import { DAY_DATES, EVENTS, VENUES, type EventId } from '@/lib/events'
import { useEventText } from '@/components/home/useEventText'
import HeartBurst from '@/components/home/HeartBurst'

const pill = 'min-h-[44px] flex items-center justify-center gap-1.5 rounded-full font-sans transition-colors active:scale-95'

interface Props {
  audience: Audience | null
  opened: EventId[]
  onOpen: (id: EventId) => void
  onOpenAll: () => void
  // Set on "/": asks whose guest this is before showing outfits.
  onWear?: (hash: string) => void
}

export default function Schedule({ audience, opened, onOpen, onOpenAll, onWear }: Props) {
  const { t } = useLang()
  const text = useEventText()
  const games = useGameCopy()
  const themesRoute = AUDIENCE_CONFIG[audience ?? 'bride'].themesRoute
  const [taps, setTaps] = useState<Partial<Record<EventId, number>>>({})
  const [burst, setBurst] = useState<{ theme: PartyTheme; n: number } | null>(null)
  const celebrate = (theme: PartyTheme) => setBurst((b) => ({ theme, n: (b?.n ?? 0) + 1 }))
  useEffect(() => {
    if (!burst) return
    const id = setTimeout(() => setBurst(null), 4200)
    return () => clearTimeout(id)
  }, [burst])
  const dayLabels = [t.itDay1, t.itDay2]

  return (
    <section id="schedule" className="bg-cream px-4 md:px-8 py-10 scroll-mt-12">
      <div className="max-w-5xl mx-auto">
        {burst && <Party key={burst.n} theme={burst.theme} rain={0} cannons className="fixed inset-0 z-[90]" />}
        <h2 className="font-serif italic text-ink leading-tight" style={{ fontSize: 'clamp(2rem, 8vw, 2.8rem)' }}>{t.rvHeading}</h2>
        <div className="flex items-center justify-between gap-3 mt-1 mb-5">
          <p className="font-sans text-stone" style={{ fontSize: '0.9rem' }} aria-live="polite">{t.rvCount.replace('{n}', String(opened.length))}</p>
          {opened.length < EVENTS.length && (
            <button type="button" onClick={() => { buzz('win'); onOpenAll(); celebrate('party') }} className="min-h-[40px] rounded-full bg-burgundy text-paper-light font-sans px-4" style={{ fontSize: '0.82rem' }}>{t.rvAll}</button>
          )}
        </div>

        <div className="grid gap-8 md:grid-cols-2 md:gap-5">
          {DAY_DATES.map((date, di) => (
            <div key={date}>
              <h3 className="flex items-center gap-3 font-sans font-medium uppercase text-burgundy mb-3" style={{ fontSize: '0.76rem', letterSpacing: '0.16em' }}>
                {dayLabels[di]}<span aria-hidden="true" className="flex-1 h-px bg-thread-border" />
              </h3>
              <ol className="space-y-4">
                {EVENTS.filter((e) => e.date === date).map((e, i) => {
                  const x = text(e)
                  const venue = VENUES[e.venue]
                  const { background, dark, stickers } = LOOK[e.id]
                  const onHead = dark ? 'text-paper-light' : 'text-ink'
                  const isOpen = opened.includes(e.id)
                  return (
                    <motion.li key={e.id} id={`ev-${e.id}`} className="scroll-mt-16"
                      initial={{ opacity: 0, y: 40, rotate: i % 2 ? 3 : -3 }} whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                      viewport={{ once: true, margin: '-40px' }} transition={{ type: 'spring', stiffness: 170, damping: 16 }}>
                      {!isOpen ? (
                        <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={() => { buzz('good'); onOpen(e.id); celebrate(e.id) }}
                          aria-label={`${x.name}. ${t.rvTap}`}
                          className="relative block w-full h-56 rounded-3xl overflow-hidden text-white shadow-[0_14px_34px_rgba(58,15,34,0.28)]">
                          <Image src={`/artwork/${x.chapter.art}`} alt="" fill sizes="(min-width: 768px) 500px, 100vw" className="object-cover ken-burns" />
                          <span aria-hidden="true" className="absolute inset-0 opacity-75" style={{ background }} />
                          <span aria-hidden="true" className="absolute inset-0 bg-black/20" />
                          <Party theme={e.id} rain={7} />
                          {stickers.slice(0, 2).map((sticker, n) => (
                            <span key={sticker} aria-hidden="true" className={`sticker-bob absolute ${n ? 'right-4 bottom-5 rotate-12' : 'left-4 top-5 -rotate-12'}`} style={{ fontSize: '2.3rem', animationDelay: `${n * 0.8}s` }}>{sticker}</span>
                          ))}
                          <span className="relative h-full flex flex-col items-center justify-center px-4">
                            <span className="font-display leading-none text-[#FFE3A3]" style={{ fontSize: '1.9rem' }}>{x.title}</span>
                            <span className="font-serif leading-[1.08] mt-1" style={{ fontSize: '2.1rem', textShadow: '0 2px 10px rgba(0,0,0,0.5)' }}>{x.name}</span>
                            <span className="font-sans font-semibold mt-1.5 text-balance" style={{ fontSize: '0.84rem', textShadow: '0 2px 8px rgba(0,0,0,0.6)' }}>{games[e.id].hype}</span>
                            <span className="play-pulse mt-4 rounded-full bg-white text-burgundy font-sans font-bold px-5 py-2.5" style={{ fontSize: '0.9rem' }}>&#127873; {t.rvTap}</span>
                          </span>
                        </motion.button>
                      ) : (
                    <motion.div initial={{ rotateY: 90, scale: 0.94 }} animate={{ rotateY: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 17 }}
                      className="rounded-3xl overflow-hidden bg-paper-light border border-thread-border/60 shadow-[0_10px_30px_rgba(58,15,34,0.12)]">
                      <div className="relative overflow-hidden flex items-center gap-3 px-4 py-3.5" style={{ background }}>
                        <Party theme={e.id} rain={5} />
                        <div className="relative min-w-0 flex-1">
                          <p className={`font-display leading-none ${dark ? 'text-[#FFE3A3]' : 'text-burgundy'}`} style={{ fontSize: '1.45rem' }}>{x.title} {stickers[0]}</p>
                          <h4 className={`font-serif leading-[1.1] ${onHead}`} style={{ fontSize: '1.7rem' }}>{x.name}</h4>
                          <p className={`font-sans font-medium mt-1 ${onHead}`} style={{ fontSize: '0.95rem' }}>{x.time}</p>
                          {e.readyByFive && <p className={`font-sans opacity-80 ${onHead}`} style={{ fontSize: '0.75rem' }}>{t.scReady}</p>}
                        </div>
                        <div className={`relative flex-shrink-0 w-[4.75rem] h-24 rounded-t-full rounded-b-xl overflow-hidden border-2 ${dark ? 'border-[#F3D9A4]/70' : 'border-gold'}`}>
                          <Image src={`/artwork/${x.chapter.art}`} alt="" fill sizes="80px" className="object-cover" />
                        </div>
                      </div>

                      <div className="px-4 py-3.5">
                        <div className="flex items-center justify-between gap-3">
                          <p className="font-sans text-ink leading-snug" style={{ fontSize: '0.9rem' }}>{venue.short}</p>
                          <a href={venue.maps} target="_blank" rel="noopener noreferrer"
                            className="flex-shrink-0 min-h-[44px] flex items-center rounded-full border border-burgundy text-burgundy font-sans px-3.5 hover:bg-burgundy hover:text-paper-light transition-colors" style={{ fontSize: '0.76rem' }}>
                            {t.scDirections} &#8599;
                          </a>
                        </div>
                        {x.flow && <p className="font-sans text-ink bg-gold/15 rounded-xl px-3 py-2 mt-2.5 leading-[1.5]" style={{ fontSize: '0.82rem' }}>{x.flow}</p>}
                        <p className="font-sans text-stone leading-[1.5] mt-2.5" style={{ fontSize: '0.82rem' }}>{x.dressLabel}: {x.dress}</p>
                        <div className="flex gap-1.5 mt-2" aria-hidden="true">
                          {x.chapter.palette.map((p) => (
                            <span key={p} className="w-4 h-4 rounded-full border border-ink/15" style={{ background: PALETTE_HEX[p] }} />
                          ))}
                        </div>
                        <div className="flex items-stretch gap-2 mt-3">
                          <Link href={`${themesRoute}#${e.id}`} onClick={onWear && ((ev) => { ev.preventDefault(); onWear(`#${e.id}`) })} className={`${pill} flex-1 bg-burgundy text-paper-light`} style={{ fontSize: '0.8rem' }}>
                            {t.dkWear}
                          </Link>
                          <button type="button" onClick={() => downloadCalendar(e.id)} aria-label={`${t.scAddCal}: ${x.name}`} title={t.scAddCal}
                            className={`${pill} w-11 border border-thread-border text-burgundy hover:border-burgundy`}>
                            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4M12 13v5M9.5 15.5h5" />
                            </svg>
                          </button>
                          <button type="button" onClick={() => { buzz('tap'); setTaps((s) => ({ ...s, [e.id]: (s[e.id] ?? 0) + 1 })) }}
                            aria-label={`${t.dkCantWait}: ${x.name}`} title={t.dkCantWait}
                            className={`${pill} relative min-w-11 px-3 border border-thread-border text-burgundy hover:border-burgundy`}>
                            <span aria-hidden="true" style={{ color: taps[e.id] ? '#ED237A' : undefined }}>&#9829;</span>
                            {taps[e.id] ? <span style={{ fontSize: '0.8rem' }}>{taps[e.id]}</span> : null}
                            <HeartBurst tick={taps[e.id] ?? 0} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                      )}
                    </motion.li>
                  )
                })}
              </ol>
            </div>
          ))}
        </div>

        {!audience && (
          <div className="mt-8 rounded-3xl border border-gold/60 bg-paper-light px-4 py-4 text-center shadow-[0_10px_30px_rgba(58,15,34,0.10)] md:max-w-xl md:mx-auto">
            <h3 className="font-serif text-ink leading-tight" style={{ fontSize: '1.45rem' }}>{t.svSideTitle}</h3>
            <p className="font-sans text-stone leading-[1.5] mt-1" style={{ fontSize: '0.86rem' }}>{t.swPick}</p>
            <div className="grid grid-cols-2 gap-2 mt-3">
              {(['bride', 'groom'] as const).map((side) => (
                <Link key={side} href={`${AUDIENCE_CONFIG[side].route}#schedule`} className={`${pill} bg-burgundy text-paper-light`} style={{ fontSize: '0.86rem' }}>
                  {side === 'bride' ? t.swSakshi : t.swSahil}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Sahil's side stays at the hotel, so the printed itinerary meets them there. */}
        {audience === 'groom' && (
          <div className="mt-8 flex items-start gap-3.5 rounded-3xl border border-gold/60 bg-paper-light px-4 py-4 shadow-[0_10px_30px_rgba(58,15,34,0.10)] md:max-w-xl md:mx-auto">
            <span aria-hidden="true" className="sticker-bob flex-shrink-0" style={{ fontSize: '2.2rem' }}>&#127873;</span>
            <div className="min-w-0">
              <p className="font-sans font-medium uppercase text-burgundy" style={{ fontSize: '0.7rem', letterSpacing: '0.14em' }}>{t.kitWhen}</p>
              <h3 className="font-serif text-ink leading-tight mt-1 text-balance" style={{ fontSize: '1.45rem' }}>{t.kitTitle}</h3>
              <p className="font-sans text-stone leading-[1.5] mt-1.5" style={{ fontSize: '0.86rem' }}>{t.kitBody}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
