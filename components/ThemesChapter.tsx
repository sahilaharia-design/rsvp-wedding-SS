'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { PALETTE_HEX, PALETTE_KO } from '@/lib/palette'
import { useLang, themesStrings } from '@/contexts/Language'
import Party from '@/components/fx/Party'
import { useEventText } from '@/components/home/useEventText'
import { EVENTS, VENUES, type EventId } from '@/lib/events'
import { LOOK } from '@/lib/looks'

const CORNERS = ['left-2 top-4 -rotate-12', 'right-2 top-10 rotate-12', 'left-4 bottom-6 rotate-6', 'right-4 bottom-10 -rotate-6']

const EASE = [0.25, 0.1, 0.25, 1] as const

export interface ThemesChapterData {
  id: string
  number: number
  date: string
  timeOfDay: string
  art: string
  /** Path to the full illustrated invitation card (with its own baked-in
      text) — offered as a supplementary view/download, never the only
      accessible source of the dress code. */
  card?: string
  palette: string[]
  event: string
  story: string
  shortLine: string
  dressCode?: string
  men?: string
  women?: string
  fabricNote?: string
  menLooks?: string[]
  womenLooks?: string[]
  womenLooksNote?: string
}

export default function ThemesChapter({
  chapter, reverse,
}: { chapter: ThemesChapterData; reverse: boolean }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-100px' })
  const [imgError, setImgError] = useState(false)
  const [cardError, setCardError] = useState(false)
  const { lang, t } = useLang()
  const tt = themesStrings[lang]
  const eventText = useEventText()
  const event = EVENTS.find((e) => e.id === chapter.id)
  const x = event && eventText(event)
  const { background, stickers } = LOOK[chapter.id as EventId] ?? LOOK.bloom

  return (
    <section id={chapter.id} ref={ref} className="relative scroll-mt-28 overflow-hidden px-3 pb-5 md:px-8 md:pb-8" style={{ overflow: 'clip', background }}>
      <div className="max-w-6xl mx-auto md:grid md:grid-cols-2 md:gap-8 md:items-start">
        {/* The celebration's own party: colour, confetti, name, time and picture. */}
        <div className={`relative -mx-3 md:mx-0 px-3 pt-10 pb-7 text-center text-white md:sticky md:top-24 ${reverse ? 'md:order-2' : ''}`}>
          <div aria-hidden="true" className="sunburst" />
          <Party theme={chapter.id as EventId} rain={9} cannons={inView} />
          {stickers.map((sticker, i) => (
            <span key={sticker} aria-hidden="true" className={`sticker-bob absolute ${CORNERS[i]}`} style={{ fontSize: '2.4rem', animationDelay: `${i * 0.6}s` }}>{sticker}</span>
          ))}
          <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={inView ? { opacity: 1, scale: 1 } : {}} transition={{ type: 'spring', stiffness: 160, damping: 13 }} className="relative">
            <p className="font-sans font-semibold uppercase" style={{ fontSize: '0.78rem', letterSpacing: '0.2em' }}>
              {tt.dow[chapter.date] ?? chapter.date}
            </p>
            <h2 className="font-serif italic leading-[1.05] mt-1 px-10 text-balance" style={{ fontSize: 'clamp(2.6rem, 11vw, 4rem)', textShadow: '0 3px 0 rgba(0,0,0,0.25)' }}>
              {x?.name ?? chapter.event}
            </h2>
            {x && (
              <p className="mt-2">
                <span className="inline-block -rotate-2 rounded-full bg-white text-burgundy font-sans font-bold px-5 py-2 shadow-lg" style={{ fontSize: '1.2rem' }}>{x.time}</span>
              </p>
            )}
            {event && (
              <a href={VENUES[event.venue].maps} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-[44px] mt-1 px-3 font-sans underline underline-offset-4" style={{ fontSize: '0.92rem' }}>
                {VENUES[event.venue].short} &#8599;
              </a>
            )}
          </motion.div>
          <div className="relative mx-auto mt-5 aspect-[4/5] w-[76%] max-w-[360px] overflow-hidden rounded-t-full rounded-b-3xl border-4 border-white shadow-2xl">
            {!imgError ? (
              <div className="absolute inset-0 ken-burns">
                <Image
                  src={`/artwork/${chapter.art}`}
                  alt={`${chapter.event} — illustrated, symbolic artwork for the ${chapter.event} celebration`}
                  fill sizes="(max-width: 768px) 76vw, 360px"
                  className="object-cover"
                  onError={() => setImgError(true)}
                />
              </div>
            ) : (
              <div className="absolute inset-0" style={{ background: `linear-gradient(160deg, ${PALETTE_HEX[chapter.palette[0]] ?? '#E8C5BE'}, ${PALETTE_HEX[chapter.palette[chapter.palette.length - 1]] ?? '#DDC8A5'})` }} />
            )}
          </div>
        </div>

        {/* Text */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={inView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.7, ease: EASE }}
          className="relative rounded-3xl bg-paper px-5 py-7 md:px-8 shadow-2xl md:my-8">
          <p className="font-sans uppercase text-gold mb-2" style={{ fontSize: '0.8rem', letterSpacing: '0.28em' }}>
            {tt.chapterLabel} {chapter.number} &middot; {chapter.event}
          </p>
          <h3 className="font-serif text-ink mb-2" style={{ fontSize: 'clamp(1.8rem, 4.2vw, 2.6rem)' }}>
            {chapter.shortLine}
          </h3>
          <p className="font-sans text-stone mb-5" style={{ fontSize: '0.95rem', letterSpacing: '0.04em' }}>
            {tt.dow[chapter.date] ?? chapter.date} &middot; {tt.timeOfDay[chapter.timeOfDay] ?? chapter.timeOfDay}
          </p>
          <p className="font-serif italic leading-[1.7] text-ink/90 mb-7" style={{ fontSize: '1.15rem' }}>
            {chapter.story}
          </p>

          {/* What to wear — visible without hover, useful even if the image above fails */}
          <div id={`${chapter.id}-wear`} className="hover-lift bg-ivory/70 rounded-xl p-6 border border-thread-border/50">
            <p className="font-sans uppercase text-ink/60 mb-3" style={{ fontSize: '0.78rem', letterSpacing: '0.2em' }}>
              {tt.whatToWearEyebrow}
            </p>

            {chapter.dressCode && (
              <p className="font-sans text-ink mb-3" style={{ fontSize: '1.05rem' }}>
                <span className="font-semibold">{tt.dressCode}:</span> {chapter.dressCode}
                {chapter.fabricNote && <span className="text-stone"> &nbsp;&middot;&nbsp; {chapter.fabricNote}</span>}
              </p>
            )}

            {chapter.men && (
              <p className="font-sans text-ink mb-1" style={{ fontSize: '1rem' }}>
                <span className="font-semibold">{tt.men}:</span> {chapter.men}
              </p>
            )}
            {chapter.women && (
              <p className="font-sans text-ink mb-3" style={{ fontSize: '1rem' }}>
                <span className="font-semibold">{tt.women}:</span> {chapter.women}
                {chapter.fabricNote && !chapter.dressCode && <span className="text-stone"> &nbsp;&middot;&nbsp; {chapter.fabricNote}</span>}
              </p>
            )}

            {((chapter.menLooks && chapter.menLooks.length > 0) || (chapter.womenLooks && chapter.womenLooks.length > 0)) && (
              <>
                <p className="font-sans italic text-stone/80 mb-3" style={{ fontSize: '0.85rem' }}>
                  {tt.looksInspirationNote}
                </p>
                <div className="grid sm:grid-cols-2 gap-5 mb-4">
                {chapter.menLooks && chapter.menLooks.length > 0 && (
                  <div>
                    <p className="font-sans uppercase text-ink/50 mb-1.5" style={{ fontSize: '0.72rem', letterSpacing: '0.16em' }}>
                      {t.forMen}
                    </p>
                    <ul className="font-sans text-stone list-disc pl-5 space-y-1" style={{ fontSize: '0.95rem' }}>
                      {chapter.menLooks.map((look) => <li key={look}>{look}</li>)}
                    </ul>
                  </div>
                )}
                {chapter.womenLooks && chapter.womenLooks.length > 0 && (
                  <div>
                    <p className="font-sans uppercase text-ink/50 mb-1.5" style={{ fontSize: '0.72rem', letterSpacing: '0.16em' }}>
                      {t.forWomen}
                    </p>
                    <ul className="font-sans text-stone list-disc pl-5 space-y-1" style={{ fontSize: '0.95rem' }}>
                      {chapter.womenLooks.map((look) => <li key={look}>{look}</li>)}
                    </ul>
                    {chapter.womenLooksNote && (
                      <p className="font-sans text-burgundy/80 italic mt-2" style={{ fontSize: '0.85rem' }}>
                        {chapter.womenLooksNote}
                      </p>
                    )}
                  </div>
                )}
                </div>
              </>
            )}

            {/* Palette — decorative, named explicitly so it's never mistaken for a dress-code instruction */}
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-sans uppercase text-ink/50 mr-1" style={{ fontSize: '0.72rem', letterSpacing: '0.16em' }}>{tt.palette}:</span>
              {chapter.palette.map((name) => (
                <span key={name} className="inline-flex items-center gap-1.5 bg-white/60 rounded-full pl-1 pr-2.5 py-1">
                  <span className="w-3.5 h-3.5 rounded-full inline-block border border-black/10"
                    style={{ background: PALETTE_HEX[name] ?? '#ccc' }} />
                  <span className="font-sans text-ink/70" style={{ fontSize: '0.8rem' }}>{lang === 'ko' ? PALETTE_KO[name] ?? name : name}</span>
                </span>
              ))}
            </div>
            <p className="font-sans text-stone/70 mt-2" style={{ fontSize: '0.82rem' }}>
              {tt.paletteDisclaimer}
            </p>

          </div>

          {/* Invitation card — shown in full, directly on the page, so the
              actual illustrated reference never requires a click or a new
              tab to see. */}
          {chapter.card && !cardError && (
            <div className="relative mt-6 rounded-2xl overflow-hidden"
              style={{ aspectRatio: '561 / 701', border: '2px solid var(--thread-border, #D8C6AD)', boxShadow: '0 16px 40px rgba(48,54,50,0.12)' }}>
              <Image
                src={chapter.card}
                alt={`${chapter.event} illustrated invitation card — dress code, palette and outfit reference`}
                fill sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                onError={() => setCardError(true)}
              />
            </div>
          )}
        </motion.div>
      </div>
    </section>
  )
}
