'use client'

// The first screen: who is getting married, what happens on which day, one
// big "press play" and four games. Guests in a hurry skip to the timings.
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import type { Audience } from '@/lib/audience'
import Countdown from '@/components/Countdown'
import Party from '@/components/fx/Party'
import GameBubbles from '@/components/peek/GameBubbles'
import type { EventId } from '@/lib/events'

const shadow = { textShadow: '0 3px 0 rgba(90,0,40,0.35)' }

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24, scale: 0.92 },
  animate: { opacity: 1, y: 0, scale: 1 },
  transition: { type: 'spring' as const, stiffness: 160, damping: 15, delay },
})

function Sticker({ children, className, color, delay }: { children: React.ReactNode; className: string; color: string; delay: number }) {
  return (
    <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 13, delay }}
      className={`absolute z-10 ${className}`}>
      <span className={`sticker-bob block rounded-full px-2.5 py-1 font-sans font-bold shadow-lg border-2 border-white whitespace-nowrap ${color}`} style={{ fontSize: '0.76rem', animationDelay: `${delay}s` }}>
        {children}
      </span>
    </motion.span>
  )
}

interface Props {
  audience: Audience | null
  played: EventId[]
  onPlay: () => void
  onSkip: () => void
  onGame: (index: number) => void
}

export default function PartyHero({ audience, played, onPlay, onSkip, onGame }: Props) {
  const { t } = useLang()
  const names = [`🌿 ${t.exEvMehndi}`, `🥂 ${t.exEvEngage}`, `🌼 ${t.exEvHaldi}`, `🥁 ${t.exEvWedding}`]

  return (
    <section id="hero" className="relative overflow-hidden text-center" style={{ overflow: 'clip', background: 'linear-gradient(170deg,#b80d5b 0%,#ff3d6e 45%,#ff8a1f 100%)' }}>
      <div aria-hidden="true" className="sunburst" />
      <Party rain={11} cannons />

      <div className="relative max-w-6xl mx-auto px-4 md:px-8 pt-3 lg:pt-8 pb-7 lg:grid lg:grid-cols-2 lg:gap-x-8 lg:items-center">
        <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
          <motion.p {...rise(0.05)} className="font-display text-white leading-none" style={{ fontSize: 'clamp(1.7rem, 7.5vw, 2.8rem)', ...shadow }}>
            #SakshiKoMilaKinara
          </motion.p>
          <motion.h1 {...rise(0.15)} className="font-serif italic text-white leading-[1.02] mt-1 text-balance" style={{ fontSize: 'clamp(2.5rem, 11.5vw, 5rem)', ...shadow }}>
            {t.hpExcited}
          </motion.h1>
          <motion.p {...rise(0.25)} className="font-sans font-semibold text-white mt-1" style={{ fontSize: '0.92rem' }}>{t.pkMarried}</motion.p>
        </div>

        {/* The couple, with the play button on top of them. */}
        <div className="relative mx-auto mt-2 w-full max-w-[420px] h-[clamp(222px,calc(100svh-437px),440px)] lg:h-[clamp(330px,58svh,500px)] lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:h-[min(76svh,620px)] lg:max-w-none">
          <motion.button type="button" onClick={onPlay} aria-label={`${t.plPress}. ${t.pkPlaySub}`}
            initial={{ y: '30%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 80, damping: 15, delay: 0.2 }}
            className="absolute inset-0 w-full">
            <Image src="/photos/us-gaze-sticker.webp" alt="Sakshi and Dr. Sahil smiling at each other" fill unoptimized priority className="object-contain object-bottom" />
          </motion.button>
          {/* The two days at a glance: the 20th down the left, the 21st down the right. */}
          <Sticker delay={0.6} className="left-0 top-0 -rotate-6" color="bg-[#FFD84D] text-burgundy">20 JAN</Sticker>
          <Sticker delay={0.75} className="left-0 top-[17%] rotate-3" color="bg-white text-burgundy">&#127807; {t.exEvMehndi}</Sticker>
          <Sticker delay={0.9} className="left-0 top-[34%] -rotate-3" color="bg-[#7a22c9] text-white">&#129346; {t.pkCocktail}</Sticker>
          <Sticker delay={1.05} className="left-0 top-[51%] rotate-3" color="bg-[#d1105a] text-white">&#128131; {t.pkSangeet}</Sticker>
          <Sticker delay={1.2} className="right-0 top-0 rotate-6" color="bg-[#1f8a6d] text-white">21 JAN</Sticker>
          <Sticker delay={1.35} className="right-0 top-[17%] -rotate-3" color="bg-[#ffb000] text-burgundy">&#127804; {t.exEvHaldi}</Sticker>
          <Sticker delay={1.5} className="right-0 top-[34%] rotate-3" color="bg-white text-burgundy">&#129345; {t.pkBaraat}</Sticker>
          <Sticker delay={1.65} className="right-0 top-[51%] -rotate-3" color="bg-[#3b1f8f] text-white">&#128141; {t.exEvWedding}</Sticker>
          <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center pointer-events-none">
          <motion.button type="button" onClick={onPlay} tabIndex={-1} aria-hidden="true"
            {...rise(0.55)} whileTap={{ scale: 0.92 }}
            className="pointer-events-auto flex items-center gap-3 rounded-full bg-white text-burgundy pl-2 pr-6 py-2 shadow-2xl whitespace-nowrap">
            <span className="play-pulse w-12 h-12 rounded-full bg-[#d1105a] flex items-center justify-center">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="#fff"><path d="M8 5l12 7-12 7z" /></svg>
            </span>
            <span className="text-left leading-tight">
              <span className="block font-sans font-bold" style={{ fontSize: '1.15rem' }}>{t.plPress}</span>
              <span className="block font-sans font-medium text-stone" style={{ fontSize: '0.7rem' }}>&#9835; {t.pkPlaySub}</span>
            </span>
          </motion.button>
          </div>
        </div>

        <div className="mt-2 lg:col-start-1 lg:row-start-2 lg:self-start">
          <GameBubbles played={played} onOpen={onGame} />
          <div className="mt-5 min-h-[76px]"><Countdown light /></div>
          <p className="font-sans text-white mt-2" style={{ fontSize: '0.9rem' }}>
            {audience === 'bride' ? t.brideEventDates : t.eventDates} · Delhi
          </p>
          <button type="button" onClick={onSkip} className="mt-3 min-h-[44px] rounded-full border-2 border-white/80 text-white font-sans font-medium px-5 hover:bg-white hover:text-burgundy transition-colors" style={{ fontSize: '0.86rem' }}>
            {t.plSkip} &darr;
          </button>
        </div>
      </div>

      {/* A tilted ribbon of what is coming. */}
      <div aria-hidden="true" className="marquee relative -mx-4 mb-4 -rotate-2 overflow-hidden bg-[#FFD84D] py-2.5 shadow-lg">
        <div className="marquee-track flex w-max items-center">
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0 items-center gap-6 pr-6">
              {[0, 1].map((j) => names.map((n) => (
                <span key={`${j}-${n}`} className="font-sans font-bold uppercase whitespace-nowrap text-burgundy" style={{ fontSize: '0.86rem', letterSpacing: '0.14em' }}>{n}</span>
              )))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
