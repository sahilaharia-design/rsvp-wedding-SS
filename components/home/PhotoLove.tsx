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
    <section className="bg-paper px-6 py-16 overflow-hidden text-center">
      <h2 className="font-serif italic text-ink leading-[1.15] mb-8" style={{ fontSize: 'clamp(1.8rem, 6.5vw, 2.6rem)' }}>{t.phHeading}</h2>

      <motion.div
        initial={{ opacity: 0, rotate: -9, scale: 0.85 }}
        whileInView={{ opacity: 1, rotate: -2.5, scale: 1 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ type: 'spring', stiffness: 130, damping: 13 }}
        className="relative mx-auto w-full max-w-[340px]"
      >
        <button type="button" onClick={() => setTaps((n) => n + 1)} aria-label={t.phTap}
          className="block w-full bg-white p-3 pb-4 rounded-md shadow-[0_22px_50px_rgba(58,15,34,0.3)] active:scale-[0.98] transition-transform">
          <span className="relative block w-full aspect-[592/954] overflow-hidden rounded-sm">
            <Image src="/photos/us-smile.jpg" alt="Sakshi and Dr. Sahil smiling together" fill sizes="340px" className="object-cover" />
          </span>
          <span className="block font-display text-burgundy mt-3 leading-none" style={{ fontSize: '1.9rem' }}>Sakshi &amp; Sahil</span>
        </button>
        <HeartBurst tick={taps} />
      </motion.div>

      <p className="font-sans text-stone mt-6" style={{ fontSize: '0.95rem' }} aria-live="polite">
        <span aria-hidden="true" className="text-[#ED237A]">&#9829; </span>
        {taps ? `${taps} × ♥` : t.phTap}
      </p>
      <p className="font-sans text-stone/80 mt-6" style={{ fontSize: '0.86rem' }}>{t.phShare}</p>
      <p className="font-display gold-glint text-burgundy leading-none mt-1 break-words" style={{ fontSize: 'clamp(1.9rem, 8vw, 2.8rem)' }}>#SakshiKoMilaKinara</p>
    </section>
  )
}
