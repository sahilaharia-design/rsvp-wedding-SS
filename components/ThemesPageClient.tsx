'use client'

// Page content lives here (client component, for hooks/interactivity);
// app/bride/themes/page.tsx and app/groom/themes/page.tsx are thin server
// wrappers that supply route metadata and the `audience` prop.
import Link from 'next/link'
import { motion, useScroll, useSpring } from 'framer-motion'
import { useLang, themesStrings } from '@/contexts/Language'
import ThemesChapter from '@/components/ThemesChapter'
import Party from '@/components/fx/Party'
import { LOOK } from '@/lib/looks'
import type { EventId } from '@/lib/events'
import SiteHeader from '@/components/SiteHeader'
import BottomTabBar from '@/components/BottomTabBar'
import { useThemeChapters } from '@/lib/useThemeChapters'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'

export default function ThemesPageClient({ audience }: { audience: Audience }) {
  const { t, lang } = useLang()
  const tt = themesStrings[lang]
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.3 })
  const chapters = useThemeChapters()
  const isBride = audience === 'bride'
  const homeRoute = AUDIENCE_CONFIG[audience].route

  return (
    <>
    <main className="bg-paper pb-16">
      {/* ── Reading-progress thread ── */}
      <motion.div
        className="fixed top-0 left-0 right-0 z-[90] h-[3px] origin-left"
        style={{ scaleX: progress, background: 'linear-gradient(90deg, #A17B3D, #760D25)' }}
      />

      {/* ── Nav ── */}
      <SiteHeader audience={audience} />
        <div aria-hidden="true" className="h-[108px] md:h-[62px]" />
        <nav aria-label={t.navDress} className="flex gap-2 overflow-x-auto px-4 py-2.5 bg-paper md:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {chapters.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="flex-shrink-0 rounded-full font-sans font-semibold text-white px-3.5 py-2 shadow" style={{ fontSize: '0.8rem', background: LOOK[c.id as EventId].background }}>
              {LOOK[c.id as EventId].stickers[0]} {c.event}
            </a>
          ))}
        </nav>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden text-center text-white" style={{ overflow: 'clip', background: 'linear-gradient(170deg,#b80d5b 0%,#ff3d6e 55%,#ff8a1f 100%)' }}>
        <div aria-hidden="true" className="sunburst" />
        <Party rain={14} cannons />
        <div className="relative max-w-3xl mx-auto px-6 py-10 md:py-14">
          <h1 className="font-serif italic leading-[1.1] text-balance" style={{ fontSize: 'clamp(2.3rem, 9vw, 3.8rem)', textShadow: '0 3px 0 rgba(90,0,40,0.35)' }}>
            {tt.heading}
          </h1>
          <p className="font-serif italic leading-[1.6] mt-4" style={{ fontSize: 'clamp(1.1rem, 2.6vw, 1.35rem)' }}>
            {tt.intro}
          </p>
          <p className="mt-4">
            <span className="inline-block -rotate-2 rounded-full bg-[#FFD84D] text-burgundy font-sans font-bold uppercase px-4 py-2 shadow-lg" style={{ fontSize: '0.82rem', letterSpacing: '0.1em' }}>
              {isBride ? tt.datesLineBride : tt.datesLine}
            </span>
          </p>
          <p className="font-sans mt-3" style={{ fontSize: '0.85rem' }}>
            {tt.checkoutNote}
          </p>
        </div>
      </section>

      {/* ── Chapters ── */}
      {chapters.map((c, i) => (
        <ThemesChapter key={c.id} chapter={c} reverse={i % 2 === 1} />
      ))}

      {/* ── Closing line ── */}
      <div className="text-center px-6 py-10">
        <p className="font-serif italic text-ink" style={{ fontSize: 'clamp(1.1rem, 2.6vw, 1.4rem)' }}>
          {tt.closing}
        </p>
      </div>

      {/* ── Bottom CTA — audience-specific: groom returns to travel, bride downloads the guide ── */}
      <section className="bg-cream">
        <div className="max-w-2xl mx-auto px-6 md:px-14 py-14 md:py-16 text-center">
          {isBride ? (
            <>
              <h2 className="font-serif text-ink mb-4" style={{ fontSize: 'clamp(1.5rem, 3.6vw, 2rem)' }}>
                {t.bridePdfHeading}
              </h2>
              <a href={AUDIENCE_CONFIG.bride.pdfPath} target="_blank" rel="noopener noreferrer"
                className="shimmer-btn inline-block px-9 py-4 bg-burgundy text-paper-light font-sans uppercase hover:bg-[#5c0a1c] transition-colors duration-300 rounded-sm"
                style={{ fontSize: '0.82rem', letterSpacing: '0.28em' }}>
                {t.brideSecondaryCTA}
              </a>
            </>
          ) : (
            <>
              <h2 className="font-serif text-ink mb-4" style={{ fontSize: 'clamp(1.5rem, 3.6vw, 2rem)' }}>
                {t.travelBackHeading}
              </h2>
              <p className="font-sans text-stone mb-7" style={{ fontSize: '1.05rem' }}>
                {t.travelNudge}
              </p>
              <Link href="/groom#travel-details"
                className="shimmer-btn inline-block px-9 py-4 bg-burgundy text-paper-light font-sans uppercase hover:bg-[#5c0a1c] transition-colors duration-300 rounded-sm">
                {t.groomPrimaryCTA}
              </Link>
              <div className="mt-5">
                <a href={AUDIENCE_CONFIG.groom.pdfPath} target="_blank" rel="noopener noreferrer"
                  className="font-sans text-burgundy underline decoration-gold/60 underline-offset-4 hover:text-ink transition-colors"
                  style={{ fontSize: '0.92rem' }}>
                  {t.groomDownloadLabel}
                </a>
              </div>
            </>
          )}
          <div className="mt-6">
            <Link href={homeRoute} className="inline-flex items-center min-h-[44px] font-sans text-burgundy underline decoration-gold/60 underline-offset-4 hover:text-ink transition-colors"
              style={{ fontSize: '0.92rem' }}>
              &larr; {t.navHome}
            </Link>
          </div>
        </div>
      </section>
    </main>
    <BottomTabBar audience={audience} />
    </>
  )
}
