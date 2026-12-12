'use client'

// "Are you excited for the itinerary?" — a peek at the day-wise plan before
// exact timings are released. Only times already published elsewhere on the
// site are shown; everything else carries a "Time soon" chip. When the final
// run-of-show arrives, fill in `time` for each row below.
import { motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import type { Audience } from '@/lib/audience'

const EASE = [0.25, 0.1, 0.25, 1] as const

interface Row { name: string; part: string; time: string | null }

export default function ItineraryTeaser({ audience }: { audience: Audience }) {
  const { t } = useLang()

  const days: { label: string; rows: Row[] }[] = [
    {
      label: t.itDay1,
      rows: [
        { name: t.exEvMehndi, part: t.itMorning, time: t.itMehndiTime },
        { name: t.exEvEngage, part: t.itEvening, time: null },
      ],
    },
    {
      label: t.itDay2,
      rows: [
        { name: t.exEvHaldi, part: t.itMorning, time: null },
        { name: t.exEvWedding, part: t.itEvening, time: null },
      ],
    },
    // Only Dr. Sahil's guests stay over to the 22nd.
    ...(audience === 'groom'
      ? [{ label: t.itDay3, rows: [{ name: t.itCheckout, part: t.itMorning, time: t.itCheckoutTime }] }]
      : []),
  ]

  return (
    <section id="itinerary" className="scroll-mt-20 bg-cream px-6 md:px-14 py-14 md:py-20">
      <div className="max-w-xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.7, ease: EASE }} className="text-center mb-8"
        >
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-paper-light px-3.5 py-1.5 font-sans uppercase text-gold mb-4"
            style={{ fontSize: '0.72rem', letterSpacing: '0.2em' }}>
            <span aria-hidden="true" className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-gold opacity-75 animate-ping motion-reduce:animate-none" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-gold" />
            </span>
            {t.itEyebrow}
          </p>
          <h2 className="font-serif italic text-ink leading-[1.12] mb-3" style={{ fontSize: 'clamp(2rem, 7vw, 3rem)' }}>
            {t.itHeading}
          </h2>
          <p className="font-sans text-stone leading-[1.6]" style={{ fontSize: '1.02rem' }}>{t.itBody}</p>
        </motion.div>

        <ol className="space-y-4">
          {days.map((day, i) => (
            <motion.li key={day.label}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
              className="rounded-2xl border border-thread-border/60 bg-paper-light overflow-hidden"
            >
              <p className="bg-burgundy text-paper-light font-sans uppercase px-4 py-2.5" style={{ fontSize: '0.76rem', letterSpacing: '0.16em' }}>
                {day.label}
              </p>
              <ul className="divide-y divide-thread-border/50">
                {day.rows.map((r) => (
                  <li key={r.name} className="flex items-center justify-between gap-3 px-4 py-3.5">
                    <div className="min-w-0">
                      <p className="font-serif text-ink leading-tight" style={{ fontSize: '1.15rem' }}>{r.name}</p>
                      <p className="font-sans text-stone/70 mt-0.5" style={{ fontSize: '0.78rem' }}>{r.part}</p>
                    </div>
                    {r.time ? (
                      <span className="flex-shrink-0 font-sans text-burgundy font-medium text-right" style={{ fontSize: '0.85rem' }}>{r.time}</span>
                    ) : (
                      <span className="shimmer-btn flex-shrink-0 rounded-full border border-dashed border-gold/60 bg-gold/10 px-3 py-1 font-sans text-gold" style={{ fontSize: '0.74rem' }}>
                        {t.itSoon}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </motion.li>
          ))}
        </ol>

        <p className="font-serif italic text-ink text-center mt-7" style={{ fontSize: '1.05rem' }}>{t.itFoot}</p>
      </div>
    </section>
  )
}
