'use client'

// The itinerary: one full-colour card per celebration, stacking on scroll.
// Only timings already published are shown; fill `time` in EVENTS once the
// final run-of-show arrives.
import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useLang, themesStrings } from '@/contexts/Language'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'
import { useThemeChapters } from '@/lib/useThemeChapters'
import { PALETTE_HEX } from '@/lib/palette'
import { downloadCalendar } from '@/lib/calendar'
import weddingContent from '@/content/wedding-content.json'
import HeartBurst from '@/components/home/HeartBurst'

type ChapterId = 'bloom' | 'promise' | 'romance' | 'legacy'

const LOOK: Record<ChapterId, { background: string; dark: boolean }> = {
  bloom: { background: 'linear-gradient(150deg,#17463f 0%,#3f6b50 55%,#7f8c66 100%)', dark: true },
  promise: { background: 'linear-gradient(150deg,#1b2d46 0%,#562447 55%,#8A1530 100%)', dark: true },
  romance: { background: 'linear-gradient(150deg,#a80f52 0%,#d92673 55%,#cf6a17 100%)', dark: true },
  legacy: { background: 'linear-gradient(150deg,#fff6e6 0%,#eeddb9 55%,#cfae72 100%)', dark: false },
}

const daysUntil = (date: string) => {
  const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
  return Math.round((Date.parse(date) - Date.parse(todayIST)) / 86_400_000)
}

export default function EventDeck({ audience }: { audience: Audience | null }) {
  const { t, lang } = useLang()
  const tt = themesStrings[lang]
  const chapters = useThemeChapters()
  const themesRoute = AUDIENCE_CONFIG[audience ?? 'bride'].themesRoute
  const [ready, setReady] = useState(false) // day counts are client-only
  const [taps, setTaps] = useState<Record<string, number>>({})

  useEffect(() => setReady(true), [])

  const EVENTS: { id: ChapterId; name: string; day: string; part: string; time: string | null }[] = [
    { id: 'bloom', name: t.exEvMehndi, day: t.itDay1, part: t.itMorning, time: t.itMehndiTime },
    { id: 'promise', name: t.exEvEngage, day: t.itDay1, part: t.itEvening, time: null },
    { id: 'romance', name: t.exEvHaldi, day: t.itDay2, part: t.itMorning, time: null },
    { id: 'legacy', name: t.exEvWedding, day: t.itDay2, part: t.itEvening, time: null },
  ]

  return (
    <section id="itinerary" className="relative px-4 md:px-14 pt-16 pb-14 scroll-mt-12" style={{ background: 'linear-gradient(180deg,#1a0811 0%,#2a0c1c 50%,#1a0811 100%)' }}>
      <div className="max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }} className="text-center mb-10"
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/60 px-3.5 py-1.5 font-sans uppercase text-[#F3D9A4] mb-4" style={{ fontSize: '0.72rem', letterSpacing: '0.2em' }}>
            <span aria-hidden="true" className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-[#F3B64A] opacity-75 animate-ping motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F3B64A]" />
            </span>
            {t.itEyebrow}
          </p>
          <h2 className="font-serif italic text-paper-light leading-[1.1] mb-3" style={{ fontSize: 'clamp(2.1rem, 8vw, 3.4rem)' }}>{t.itHeading}</h2>
          <p className="font-sans text-paper-light/75 leading-[1.6]" style={{ fontSize: '1rem' }}>{t.itBody}</p>
        </motion.div>

        <ol className="space-y-8">
          {EVENTS.map((e, i) => {
            const c = chapters.find((x) => x.id === e.id)
            const meta = weddingContent.chapters.find((x) => x.id === e.id)
            if (!c || !meta) return null
            const { background, dark } = LOOK[e.id]
            const main = dark ? 'text-paper-light' : 'text-ink'
            const soft = dark ? 'text-paper-light/80' : 'text-ink/75'
            const line = dark ? 'border-white/25' : 'border-ink/20'
            const d = ready ? daysUntil(meta.date) : null
            const dress = c.dressCode ?? [c.women && `${tt.women}: ${c.women}`, c.men && `${tt.men}: ${c.men}`].filter(Boolean).join(' · ')

            return (
              <li key={e.id} className="sticky" style={{ top: `calc(4.25rem + ${i * 12}px)` }}>
                <motion.article
                  initial={{ opacity: 0, scale: 0.86, rotate: i % 2 ? 3 : -3, y: 40 }}
                  whileInView={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{ type: 'spring', stiffness: 160, damping: 17 }}
                  className={`relative overflow-hidden rounded-[28px] p-5 md:p-7 border ${line} shadow-[0_-10px_40px_rgba(0,0,0,0.45)] flex flex-col`}
                  style={{ background, minHeight: 400 }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className={`rounded-full border ${line} px-3 py-1 font-sans uppercase ${main}`} style={{ fontSize: '0.68rem', letterSpacing: '0.12em' }}>{e.day}</p>
                    {d !== null && d >= 0 && (
                      <p className={`font-sans font-medium ${main}`} style={{ fontSize: '0.82rem' }}>
                        {d > 1 ? t.exInDays.replace('{n}', String(d)) : d === 1 ? t.exTomorrow : t.exToday}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 mt-4">
                    <div className="min-w-0 flex-1">
                      <p className={`font-display leading-none ${dark ? 'text-[#F3D9A4]' : 'text-burgundy'}`} style={{ fontSize: '2rem' }}>{meta.title}</p>
                      <h3 className={`font-serif leading-[1.05] mt-1 ${main}`} style={{ fontSize: 'clamp(2rem, 8.5vw, 2.9rem)' }}>{e.name}</h3>
                    </div>
                    <div className={`relative flex-shrink-0 w-24 h-32 md:w-28 md:h-36 rounded-t-full rounded-b-2xl overflow-hidden border-2 ${dark ? 'border-[#F3D9A4]/70' : 'border-gold'}`}>
                      <Image src={`/artwork/${c.art}`} alt="" fill sizes="112px" className="object-cover" />
                    </div>
                  </div>

                  <p className={`font-serif italic mt-3 ${soft}`} style={{ fontSize: '1.08rem' }}>{c.shortLine}</p>

                  <div className={`mt-auto pt-4 border-t ${line}`}>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2">
                      <span className={`font-sans font-medium ${main}`} style={{ fontSize: '0.95rem' }}>{e.part}</span>
                      {e.time ? (
                        <span className={`font-sans ${main}`} style={{ fontSize: '0.95rem' }}>· {e.time}</span>
                      ) : (
                        <span className={`rounded-full border border-dashed ${line} px-2.5 py-0.5 font-sans ${soft}`} style={{ fontSize: '0.72rem' }}>{t.itSoon}</span>
                      )}
                    </div>
                    <p className={`font-sans leading-[1.5] ${soft}`} style={{ fontSize: '0.86rem' }}>{tt.dressCode}: {dress}</p>
                    <div className="flex gap-1.5 mt-2" aria-hidden="true">
                      {c.palette.map((p) => (
                        <span key={p} className={`w-5 h-5 rounded-full border ${line}`} style={{ background: PALETTE_HEX[p] }} />
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 mt-4">
                    <Link href={`${themesRoute}#${e.id}`}
                      className={`flex-1 min-h-[46px] flex items-center justify-center rounded-full font-sans uppercase ${dark ? 'bg-paper-light text-ink' : 'bg-burgundy text-paper-light'}`}
                      style={{ fontSize: '0.74rem', letterSpacing: '0.14em' }}>
                      {t.dkWear} &rarr;
                    </Link>
                    <button type="button" onClick={() => setTaps((s) => ({ ...s, [e.id]: (s[e.id] ?? 0) + 1 }))}
                      className={`relative min-h-[46px] px-4 flex items-center justify-center gap-1.5 rounded-full border ${line} font-sans ${main} active:scale-95 transition-transform`}
                      style={{ fontSize: '0.8rem' }}>
                      <span aria-hidden="true" style={{ color: taps[e.id] ? '#FF5C9D' : 'currentColor' }}>&#9829;</span>
                      {taps[e.id] ? taps[e.id] : t.dkCantWait}
                      <HeartBurst tick={taps[e.id] ?? 0} />
                    </button>
                  </div>
                </motion.article>
              </li>
            )
          })}
        </ol>

        <div className="text-center mt-10">
          {audience === 'groom' && (
            <p className="font-sans text-paper-light/75 mb-4" style={{ fontSize: '0.9rem' }}>{t.dkCheckout}</p>
          )}
          <button type="button" onClick={downloadCalendar}
            className="shimmer-btn inline-flex items-center gap-2.5 rounded-full border-2 border-gold text-[#F3D9A4] font-sans px-6 py-3.5 hover:bg-gold/15 transition-colors"
            style={{ fontSize: '0.9rem' }}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4M12 13v5M9.5 15.5h5" />
            </svg>
            {t.dkCalendar}
          </button>
          <p className="font-serif italic text-paper-light/70 mt-5" style={{ fontSize: '1rem' }}>{t.itFoot}</p>
        </div>
      </div>
    </section>
  )
}
