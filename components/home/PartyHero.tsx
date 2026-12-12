'use client'

// First screen: the couple, one question, the countdown, one button.
// Phones get the photo full-bleed; large screens get it in an arch beside the
// copy, so the portrait is never stretched.
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import type { Audience } from '@/lib/audience'
import Countdown from '@/components/Countdown'
import HeroAtmosphere from '@/components/HeroAtmosphere'
import Confetti from '@/components/Confetti'

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 22 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] as const },
})

const shadow = { textShadow: '0 2px 14px rgba(20,6,12,0.85)' }

export default function PartyHero({ audience }: { audience: Audience | null }) {
  const { t } = useLang()
  const [pop, setPop] = useState(false)

  // One welcome burst, shortly after the photo lands.
  useEffect(() => {
    const id = setTimeout(() => setPop(true), 500)
    return () => clearTimeout(id)
  }, [])

  return (
    <section id="hero" className="relative min-h-[100svh] overflow-hidden" style={{ background: 'linear-gradient(160deg,#3a0f22 0%,#220a18 55%,#14070f 100%)' }}>
      {pop && <Confetti />}

      <div className="lg:max-w-6xl lg:mx-auto lg:px-14 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:items-center lg:min-h-[100svh]">
        <motion.div
          initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }}
          className="absolute inset-0 lg:relative lg:inset-auto lg:order-2 lg:justify-self-end lg:h-[80svh] lg:aspect-[59/89] lg:rounded-t-full lg:rounded-b-3xl lg:overflow-hidden lg:border-2 lg:border-gold/60 lg:shadow-2xl"
        >
          <Image
            src="/photos/us-gaze.jpg"
            alt="Sakshi and Dr. Sahil smiling at each other on the dance floor"
            fill priority sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
            style={{ objectPosition: '62% 0%' }}
          />
        </motion.div>
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none lg:hidden"
          style={{ background: 'linear-gradient(to top, rgba(26,8,17,0.98) 0%, rgba(26,8,17,0.9) 30%, rgba(26,8,17,0.45) 50%, rgba(26,8,17,0) 68%, rgba(26,8,17,0.45) 100%)' }} />

        <div className="relative z-10 min-h-[100svh] lg:min-h-0 lg:order-1 flex flex-col justify-end lg:justify-center items-center lg:items-start text-center lg:text-left px-6 lg:px-0 pb-24 lg:pb-0 pt-28">
          <motion.p {...rise(0.15)} className="font-display gold-glint text-paper-light leading-none mb-2"
            style={{ fontSize: 'clamp(1.7rem, 7vw, 3rem)', ...shadow }}>
            #SakshiKoMilaKinara
          </motion.p>
          <motion.h1 {...rise(0.25)} className="font-serif italic text-paper-light leading-[0.98] mb-3"
            style={{ fontSize: 'clamp(2.9rem, 12.5vw, 6rem)', ...shadow }}>
            {t.hpExcited}
          </motion.h1>
          <motion.p {...rise(0.35)} className="font-sans text-[#F3D9A4] mb-1" style={{ fontSize: '0.95rem', ...shadow }}>
            {t.hpTagline}
          </motion.p>
          <motion.p {...rise(0.4)} className="font-sans text-paper-light/85 mb-4" style={{ fontSize: '0.86rem', ...shadow }}>
            {t.namesLine} · {audience === 'bride' ? t.brideEventDates : t.eventDates} · Delhi
          </motion.p>
          <motion.div {...rise(0.45)} className="mb-5">
            <Countdown light />
          </motion.div>
          <motion.div {...rise(0.55)}>
            <a href="#itinerary"
              className="shimmer-btn inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C2185B] to-[#E2971F] text-white font-sans font-medium uppercase px-8 py-4 shadow-[0_10px_34px_rgba(226,151,31,0.45)]"
              style={{ fontSize: '0.82rem', letterSpacing: '0.16em' }}>
              {t.hpSeeItinerary}
              <span aria-hidden="true" className="gentle-float inline-block">&darr;</span>
            </a>
          </motion.div>
        </div>
      </div>
      <HeroAtmosphere />
    </section>
  )
}
