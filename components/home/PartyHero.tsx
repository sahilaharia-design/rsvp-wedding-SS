'use client'

// First screen: the couple, one question, and the programme straight away.
// Phones: photo on top, programme card overlapping its lower edge.
// Large screens: photo arch beside the copy and the programme.
import { useEffect, useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import type { Audience } from '@/lib/audience'
import Confetti from '@/components/Confetti'
import HeroAtmosphere from '@/components/HeroAtmosphere'
import Glance from '@/components/home/Glance'

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
})

const shadow = { textShadow: '0 2px 14px rgba(20,6,12,0.85)' }

export default function PartyHero({ audience }: { audience: Audience | null }) {
  const { t } = useLang()
  const [pop, setPop] = useState(false)
  const [days, setDays] = useState<number | null>(null)

  useEffect(() => {
    const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
    setDays(Math.round((Date.parse('2027-01-20') - Date.parse(todayIST)) / 86_400_000))
    const id = setTimeout(() => setPop(true), 500) // one welcome burst
    return () => clearTimeout(id)
  }, [])

  return (
    <section id="hero" className="relative overflow-hidden" style={{ background: 'linear-gradient(170deg,#3a0f22 0%,#220a18 60%,#14070f 100%)' }}>
      {pop && <Confetti />}

      <div className="lg:max-w-6xl lg:mx-auto lg:px-8 lg:py-8 lg:grid lg:grid-cols-[0.85fr_1.15fr] lg:gap-12 lg:items-center">
        <motion.div
          initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative h-[54svh] min-h-[380px] max-h-[560px] lg:h-[min(76svh,640px)] lg:max-h-none lg:rounded-t-full lg:rounded-b-3xl lg:overflow-hidden lg:border-2 lg:border-gold/60 lg:shadow-2xl"
        >
          <Image
            src="/photos/us-gaze.jpg"
            alt="Sakshi and Dr. Sahil smiling at each other on the dance floor"
            fill priority sizes="(min-width: 1024px) 40vw, 100vw"
            className="object-cover"
            style={{ objectPosition: '62% 8%' }}
          />
          <div aria-hidden="true" className="absolute inset-0 lg:hidden"
            style={{ background: 'linear-gradient(to top, #2c0c1c 0%, rgba(44,12,28,0.8) 22%, rgba(44,12,28,0) 48%)' }} />
        </motion.div>

        <div className="relative z-10 -mt-24 lg:mt-0 px-4 lg:px-0 pb-8 lg:pb-0 max-w-xl mx-auto lg:max-w-none lg:mx-0 text-center lg:text-left">
          <motion.p {...rise(0.15)} className="font-display gold-glint text-paper-light leading-none"
            style={{ fontSize: 'clamp(1.6rem, 6.5vw, 2.4rem)', ...shadow }}>
            #SakshiKoMilaKinara
          </motion.p>
          <motion.h1 {...rise(0.22)} className="font-serif italic text-paper-light leading-[1.02] mt-1"
            style={{ fontSize: 'clamp(2.6rem, 11vw, 4.2rem)', ...shadow }}>
            {t.hpExcited}
          </motion.h1>
          <motion.div {...rise(0.3)} className="flex flex-wrap items-center justify-center lg:justify-start gap-x-3 gap-y-2 mt-2 mb-5">
            <p className="font-sans text-paper-light/90" style={{ fontSize: '0.9rem' }}>
              {audience === 'bride' ? t.brideEventDates : t.eventDates} · Delhi
            </p>
            {days !== null && days > 0 && (
              <p className="rounded-full bg-gradient-to-r from-[#C2185B] to-[#E2971F] px-3 py-1 font-sans font-medium text-white" style={{ fontSize: '0.8rem' }}>
                {t.exDaysToGo.replace('{n}', String(days))}
              </p>
            )}
          </motion.div>
          <motion.div {...rise(0.38)} id="itinerary" className="scroll-mt-16">
            <Glance />
          </motion.div>
        </div>
      </div>
      <HeroAtmosphere />
    </section>
  )
}
