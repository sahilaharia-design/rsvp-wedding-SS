'use client'

// The second photo as a tilted print. Tapping it pops hearts.
import { useState } from 'react'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import HeartBurst from '@/components/home/HeartBurst'

export default function PhotoLove() {
  const { t } = useLang()
  const [taps, setTaps] = useState(0)

  return (
    <section className="bg-cream px-4 py-9 overflow-hidden">
      <div className="max-w-3xl mx-auto grid grid-cols-[minmax(0,8.5rem)_minmax(0,1fr)] sm:grid-cols-[15rem_1fr] gap-5 sm:gap-10 items-center">
        <motion.div
          initial={{ opacity: 0, rotate: -9, scale: 0.85 }} whileInView={{ opacity: 1, rotate: -3, scale: 1 }}
          viewport={{ once: true, margin: '-40px' }} transition={{ type: 'spring', stiffness: 130, damping: 13 }}
          className="relative"
        >
          <button type="button" onClick={() => setTaps((n) => n + 1)} aria-label={t.phTap}
            className="block w-full bg-white p-2 rounded-md shadow-[0_18px_40px_rgba(58,15,34,0.28)] active:scale-[0.97] transition-transform">
            <span className="relative block w-full aspect-[3/4] overflow-hidden rounded-sm" style={{ background: 'linear-gradient(170deg,#ff3d6e,#ff9a1f)' }}>
              <span aria-hidden="true" className="sunburst" />
              <Image src="/photos/us-smile-sticker.webp" alt="Sakshi and Dr. Sahil smiling together" fill unoptimized className="object-contain object-bottom" />
            </span>
          </button>
          <HeartBurst tick={taps} />
        </motion.div>
        <div>
          <h2 className="font-serif italic text-ink leading-[1.15]" style={{ fontSize: 'clamp(1.55rem, 5.5vw, 2.4rem)' }}>{t.phHeading}</h2>
          <p className="font-sans text-stone mt-3" style={{ fontSize: '0.86rem' }} aria-live="polite">
            <span aria-hidden="true" className="text-[#ED237A]">&#9829; </span>{taps ? `${taps} × ♥` : t.phTap}
          </p>
          <p className="font-sans text-stone/80 mt-4" style={{ fontSize: '0.8rem' }}>{t.phShare}</p>
          <p className="font-display gold-glint text-burgundy leading-none mt-1 whitespace-nowrap" style={{ fontSize: 'clamp(1.2rem, 5.6vw, 2.6rem)' }}>#SakshiKoMilaKinara</p>
        </div>
      </div>
    </section>
  )
}
