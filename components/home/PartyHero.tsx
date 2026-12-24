'use client'

// The first screen: who is getting married, what happens on which day, one
// "press play" and four games. Festive but ordered: one photograph, with the
// emojis kept in the margins around it so nothing is covered. Guests in a
// hurry skip to the timings.
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useLang, themesStrings } from '@/contexts/Language'
import type { Audience } from '@/lib/audience'
import Countdown from '@/components/Countdown'
import Party from '@/components/fx/Party'
import GameBubbles from '@/components/peek/GameBubbles'
import Toran from '@/components/fx/Toran'
import type { EventId } from '@/lib/events'

const GOLD = '#FFD97A'
const CREAM = '#FFF3E0'

// One emoji per celebration, the 20th on the left and the 21st on the right.
const FLOATERS = [
  { icon: '\u{1F33F}', place: 'right-full mr-3 top-[10%]' },
  { icon: '\u{1F942}', place: 'right-full mr-6 top-[41%]' },
  { icon: '\u{1F483}', place: 'right-full mr-2 top-[72%]' },
  { icon: '\u{1F33C}', place: 'left-full ml-5 top-[6%]' },
  { icon: '\u{1F941}', place: 'left-full ml-2 top-[38%]' },
  { icon: '\u{1F48D}', place: 'left-full ml-6 top-[69%]' },
]

// A CSS entrance, not a script one: the first screen must show even while a
// slow phone is still loading the page's code.
const rise = (delay: number) => ({ animationDelay: `${delay}s` })

// Sparkles sitting on the arch's gold frame.
const GLINTS = ['-top-3 left-1/2 -translate-x-1/2', 'top-[16%] -left-3', 'top-[22%] -right-3', 'bottom-[24%] -left-3', 'bottom-[30%] -right-3']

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
    { date: '2027-01-20', tag: 'bg-[#FFD84D] text-burgundy', lines: [t.exEvMehndi, `${t.pkCocktail} & ${t.pkSangeet}`] },
    { date: '2027-01-21', tag: 'bg-[#127a5e] text-white', lines: [t.exEvHaldi, `${t.pkBaraat} · ${t.pkWedding}`] },
  ] as const
  const names = [t.exEvMehndi, t.exEvEngage, t.exEvHaldi, t.exEvWedding]

  return (
    <section id="hero" className="relative overflow-hidden text-center" style={{ overflow: 'clip', color: CREAM, background: 'radial-gradient(120% 62% at 50% 30%, #dc2a70 0%, #b0105a 46%, #700a48 100%)' }}>
      <div aria-hidden="true" className="sunburst opacity-60" />
      <Party theme="petals" rain={4} />
      <div className="ss-sway relative -mt-1"><Toran id="toran-hero" /></div>

      <div className="relative max-w-6xl mx-auto px-4 md:px-8 pt-0 lg:pt-4 pb-9 lg:grid lg:grid-cols-2 lg:gap-x-10 lg:items-center">
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
          <p className="ss-rise ss-shine inline-block font-display leading-none" style={{ fontSize: 'clamp(1.45rem, 6.2vw, 2.4rem)', color: GOLD }}>
            #SakshiKoMilaKinara
          </p>
          <h1 className="ss-rise font-serif italic leading-[1.05] mt-1.5 text-balance" style={{ ...rise(0.1), fontSize: 'clamp(2.1rem, 9.5vw, 4.4rem)' }}>
            {t.hpExcited}
          </h1>
          <p className="ss-rise font-sans mt-1" style={{ ...rise(0.15), fontSize: '0.82rem' }}>{audience === 'bride' ? t.pkMarriedBride : audience === 'groom' ? t.pkMarriedGroom : t.pkMarried}</p>
        </div>

        {/* The couple under the floral arch, with the play button on its sill. */}
        <div style={rise(0.2)} className="ss-rise relative mx-auto mt-3 mb-9 h-[clamp(188px,calc(100svh-614px),420px)] w-[min(80vw,max(232px,calc((100svh-614px)*0.82)))] lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mt-0 lg:h-[clamp(430px,74svh,640px)] lg:w-[clamp(340px,57svh,480px)]">
          {FLOATERS.map((f, i) => (
            <motion.span key={f.icon} aria-hidden="true" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 240, damping: 12, delay: 0.5 + i * 0.12 }}
              className={`absolute pointer-events-none select-none ${f.place}`}>
              <span className="floaty block leading-none drop-shadow-[0_4px_8px_rgba(60,0,30,0.45)]" style={{ fontSize: '1.9rem', animationDelay: `${i * -0.7}s` }}>{f.icon}</span>
            </motion.span>
          ))}
          <span aria-hidden="true" className="absolute -inset-1.5 rounded-t-full rounded-b-[22px] border-2" style={{ borderColor: GOLD }} />
          <button type="button" onClick={onPlay} aria-label={`${t.plPress}. ${t.pkPlaySub}`} className="absolute inset-0 rounded-t-full rounded-b-2xl overflow-hidden">
            <Image src="/photos/us-hall-gaze.jpg" alt="Sakshi and Dr. Sahil beneath a floral arch" fill priority sizes="(min-width: 1024px) 480px, 80vw" className="object-cover ken-burns" style={{ objectPosition: '50% 30%' }} />
          </button>
          <span aria-hidden="true" className="absolute inset-0 rounded-t-full rounded-b-2xl overflow-hidden pointer-events-none"><span className="ss-sweep" /></span>
          {GLINTS.map((place, i) => (
            <span key={place} aria-hidden="true" className={`absolute pointer-events-none select-none ${place}`}>
              <span className="twinkle block leading-none" style={{ color: CREAM, fontSize: i % 2 ? '1rem' : '1.35rem', animationDelay: `${i * -0.47}s`, textShadow: '0 0 10px #FFD97A' }}>&#10022;</span>
            </span>
          ))}
          <div className="absolute inset-x-0 -bottom-6 flex justify-center pointer-events-none">
            <motion.button type="button" onClick={onPlay} tabIndex={-1} aria-hidden="true" whileTap={{ scale: 0.95 }}
              className="soft-pulse pointer-events-auto flex items-center gap-2.5 rounded-full pl-1.5 pr-5 py-1.5 shadow-xl whitespace-nowrap text-burgundy" style={{ background: CREAM }}>
              <span className="w-10 h-10 rounded-full bg-[#d6115f] flex items-center justify-center">
                <svg viewBox="0 0 24 24" width="18" height="18" fill={CREAM}><path d="M8 5l12 7-12 7z" /></svg>
              </span>
              <span className="text-left leading-tight">
                <span className="block font-serif font-bold" style={{ fontSize: '1.15rem' }}>{t.plPress}</span>
                <span className="block font-sans text-stone" style={{ fontSize: '0.72rem' }}>{t.pkPlaySub}</span>
              </span>
            </motion.button>
          </div>
        </div>

        <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
          <div className="mt-1"><GameBubbles played={played} onOpen={onGame} /></div>

          {/* The two days at a glance. */}
          <dl style={rise(0.3)} className="ss-rise grid grid-cols-2 max-w-[420px] mx-auto mt-5">
            {days.map((d, i) => (
              <div key={d.date} className={`px-1 ${i ? 'border-l' : ''}`} style={{ borderColor: 'rgba(255,217,122,0.45)' }}>
                <dt className="mb-1"><span className={`inline-block rounded-full px-2.5 py-0.5 font-sans font-bold uppercase ${d.tag}`} style={{ fontSize: '0.72rem', letterSpacing: '0.08em' }}>{tt.dow[d.date]}</span></dt>
                {d.lines.map((line) => (
                  <dd key={line} className="font-serif leading-snug" style={{ fontSize: '1rem' }}>{line}</dd>
                ))}
              </div>
            ))}
          </dl>

          <div className="mt-8 min-h-[76px]"><Countdown light /></div>
          <p className="font-sans mt-2 opacity-85" style={{ fontSize: '0.84rem' }}>
            {audience === 'bride' ? t.brideEventDates : t.eventDates} · {t.city}
          </p>
          <button type="button" onClick={onSkip} className="mt-4 min-h-[44px] rounded-full border font-sans px-5 hover:bg-white/10 transition-colors" style={{ fontSize: '0.82rem', borderColor: 'rgba(231,197,131,0.6)' }}>
            {t.plSkip} &darr;
          </button>
        </div>
      </div>

      {/* A marigold ribbon of what is coming. */}
      <div aria-hidden="true" className="marquee relative -mx-4 mb-4 -rotate-1 overflow-hidden bg-[#FFD84D] py-2.5 shadow-lg">
        <div className="marquee-track flex w-max items-center">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center">
              {[0, 1].map((j) => names.map((n) => (
                <span key={`${j}-${n}`} className="flex items-center gap-4 pr-4 font-sans font-bold uppercase whitespace-nowrap text-burgundy" style={{ fontSize: '0.76rem', letterSpacing: '0.18em' }}>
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
