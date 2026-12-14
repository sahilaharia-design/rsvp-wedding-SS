'use client'

// The first screen: who is getting married, what happens on which day, one
// "press play" and four games. Kept quiet on purpose: one photograph, gold
// hairlines and a few petals. Guests in a hurry skip to the timings.
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useLang, themesStrings } from '@/contexts/Language'
import type { Audience } from '@/lib/audience'
import Countdown from '@/components/Countdown'
import Party from '@/components/fx/Party'
import GameBubbles from '@/components/peek/GameBubbles'
import type { EventId } from '@/lib/events'

const GOLD = '#E7C583'
const CREAM = '#FBEBD5'

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: 'easeOut' as const, delay },
})

interface Props {
  audience: Audience | null
  played: EventId[]
  onPlay: () => void
  onSkip: () => void
  onGame: (index: number) => void
}

export default function PartyHero({ audience, played, onPlay, onSkip, onGame }: Props) {
  const { t, lang } = useLang()
  const tt = themesStrings[lang]
  const days = [
    { date: '2027-01-20', lines: [t.exEvMehndi, `${t.pkCocktail} & ${t.pkSangeet}`] },
    { date: '2027-01-21', lines: [t.exEvHaldi, `${t.pkBaraat} · ${t.pkWedding}`] },
  ] as const
  const names = [t.exEvMehndi, t.exEvEngage, t.exEvHaldi, t.exEvWedding]

  return (
    <section id="hero" className="relative overflow-hidden text-center" style={{ overflow: 'clip', color: CREAM, background: 'radial-gradient(120% 70% at 50% 32%, #7c1c47 0%, #561031 48%, #350a22 100%)' }}>
      <Party theme="petals" rain={1.6} />

      <div className="relative max-w-6xl mx-auto px-4 md:px-8 pt-4 lg:pt-10 pb-9 lg:grid lg:grid-cols-2 lg:gap-x-10 lg:items-center">
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
          <motion.p {...rise(0.05)} className="font-display leading-none" style={{ fontSize: 'clamp(1.45rem, 6.2vw, 2.4rem)', color: GOLD }}>
            #SakshiKoMilaKinara
          </motion.p>
          <motion.h1 {...rise(0.15)} className="font-serif italic leading-[1.05] mt-1.5 text-balance" style={{ fontSize: 'clamp(2.1rem, 9.5vw, 4.4rem)' }}>
            {t.hpExcited}
          </motion.h1>
          <motion.p {...rise(0.25)} className="font-sans mt-1 opacity-85" style={{ fontSize: '0.82rem' }}>{t.pkMarried}</motion.p>
        </div>

        {/* The couple under the floral arch, with the play button on its sill. */}
        <motion.div {...rise(0.3)} className="relative mx-auto mt-3 mb-9 h-[clamp(188px,calc(100svh-528px),420px)] w-[min(80vw,max(232px,calc((100svh-528px)*0.82)))] lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mt-0 lg:h-[clamp(430px,74svh,640px)] lg:w-[clamp(340px,57svh,480px)]">
          <span aria-hidden="true" className="absolute -inset-1.5 rounded-t-full rounded-b-[22px] border opacity-60" style={{ borderColor: GOLD }} />
          <button type="button" onClick={onPlay} aria-label={`${t.plPress}. ${t.pkPlaySub}`} className="absolute inset-0 rounded-t-full rounded-b-2xl overflow-hidden">
            <Image src="/photos/us-hall-gaze.jpg" alt="Sakshi and Dr. Sahil beneath a floral arch" fill priority sizes="(min-width: 1024px) 480px, 80vw" className="object-cover ken-burns" style={{ objectPosition: '50% 30%' }} />
          </button>
          <div className="absolute inset-x-0 -bottom-6 flex justify-center pointer-events-none">
            <motion.button type="button" onClick={onPlay} tabIndex={-1} aria-hidden="true" whileTap={{ scale: 0.95 }}
              className="soft-pulse pointer-events-auto flex items-center gap-2.5 rounded-full pl-1.5 pr-5 py-1.5 shadow-xl whitespace-nowrap text-burgundy" style={{ background: CREAM }}>
              <span className="w-10 h-10 rounded-full bg-burgundy flex items-center justify-center">
                <svg viewBox="0 0 24 24" width="18" height="18" fill={CREAM}><path d="M8 5l12 7-12 7z" /></svg>
              </span>
              <span className="text-left leading-tight">
                <span className="block font-serif font-bold" style={{ fontSize: '1.15rem' }}>{t.plPress}</span>
                <span className="block font-sans text-stone" style={{ fontSize: '0.66rem' }}>{t.pkPlaySub}</span>
              </span>
            </motion.button>
          </div>
        </motion.div>

        <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
          {/* The two days at a glance. */}
          <motion.dl {...rise(0.45)} className="grid grid-cols-2 max-w-[420px] mx-auto">
            {days.map((d, i) => (
              <div key={d.date} className={`px-1 ${i ? 'border-l' : ''}`} style={{ borderColor: 'rgba(231,197,131,0.35)' }}>
                <dt className="font-sans uppercase" style={{ fontSize: '0.64rem', letterSpacing: '0.16em', color: GOLD }}>{tt.dow[d.date]}</dt>
                {d.lines.map((line) => (
                  <dd key={line} className="font-serif leading-snug" style={{ fontSize: '1rem' }}>{line}</dd>
                ))}
              </div>
            ))}
          </motion.dl>

          <div className="mt-3.5"><GameBubbles played={played} onOpen={onGame} /></div>

          <div className="mt-8 min-h-[76px]"><Countdown light /></div>
          <p className="font-sans mt-2 opacity-85" style={{ fontSize: '0.84rem' }}>
            {audience === 'bride' ? t.brideEventDates : t.eventDates} · Delhi
          </p>
          <button type="button" onClick={onSkip} className="mt-4 min-h-[44px] rounded-full border font-sans px-5 hover:bg-white/10 transition-colors" style={{ fontSize: '0.82rem', borderColor: 'rgba(231,197,131,0.6)' }}>
            {t.plSkip} &darr;
          </button>
        </div>
      </div>

      {/* A thin ribbon of what is coming. */}
      <div aria-hidden="true" className="marquee relative overflow-hidden border-t py-3" style={{ borderColor: 'rgba(231,197,131,0.3)' }}>
        <div className="marquee-track flex w-max items-center">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {[0, 1].map((j) => names.map((n) => (
                <span key={`${j}-${n}`} className="flex items-center gap-5 pr-5 font-sans uppercase whitespace-nowrap" style={{ fontSize: '0.7rem', letterSpacing: '0.22em', color: GOLD }}>
                  {n}<span>&#10022;</span>
                </span>
              )))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
