'use client'

// The one home page, used by /, /bride and /groom. No entrance gate, popup or
// guest picker: photo and countdown, itinerary, photo, then the practical
// things. `audience` is null on "/".
import { useCallback, useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import { AUDIENCE_CONFIG, OTHER_AUDIENCE, type Audience } from '@/lib/audience'
import SiteHeader from '@/components/SiteHeader'
import BottomTabBar from '@/components/BottomTabBar'
import HashtagMarquee from '@/components/HashtagMarquee'
import PartyHero from '@/components/home/PartyHero'
import EventDeck from '@/components/home/EventDeck'
import PhotoLove from '@/components/home/PhotoLove'

// The two forms load only when a guest opens them.
const MehndiRSVPSection = dynamic(() => import('@/components/MehndiRSVPSection'), { ssr: false })
const TravelDetailsSection = dynamic(() => import('@/components/TravelDetailsSection'), { ssr: false })

type Panel = 'mehndi-rsvp' | 'travel-details'

// Scroll to a panel once its lazily loaded form is on the page.
function scrollWhenReady(id: string, tries = 40) {
  const el = document.getElementById(id)
  if (el) { el.scrollIntoView({ behavior: 'instant', block: 'start' }); return }
  if (tries > 0) setTimeout(() => scrollWhenReady(id, tries - 1), 100)
}

const ICONS = {
  dress: <path d="M9 3l3 3 3-3 3 3-2 4 3 11H5l3-11-2-4z" />,
  mehndi: <path d="M12 21c-4 0-6-3-6-7V8a1.5 1.5 0 013 0v4V5a1.5 1.5 0 013 0v6V4.5a1.5 1.5 0 013 0V11V7a1.5 1.5 0 013 0v8c0 4-2 6-6 6z" />,
  makeup: <path d="M9 21h6v-7H9zM10 14v-4h4v4M10 10V6l4-3v7" />,
  faq: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 015 0c0 1.7-2.5 2-2.5 3.5M12 16.5v.5" /></>,
  pdf: <path d="M7 3h7l5 5v13H7zM14 3v5h5M12 11v6M9.5 14.5L12 17l2.5-2.5" />,
  travel: <path d="M5 11h14M7 4h10a2 2 0 012 2v9a3 3 0 01-3 3H8a3 3 0 01-3-3V6a2 2 0 012-2zM9 21l1-3M15 21l-1-3" />,
}

export default function WeddingHome({ audience }: { audience: Audience | null }) {
  const { t } = useLang()
  const cfg = AUDIENCE_CONFIG[audience ?? 'bride']
  const [open, setOpen] = useState<Record<Panel, boolean>>({ 'mehndi-rsvp': false, 'travel-details': false })

  const openPanel = useCallback((id: Panel) => {
    setOpen((s) => ({ ...s, [id]: true }))
    scrollWhenReady(id)
  }, [])

  // Links that must keep working: #mehndi-rsvp and #travel-details (printed in
  // the guest PDFs and used by the FAQ and other pages), plus the tab bar.
  useEffect(() => {
    const handle = (hash: string) => {
      const id = hash.replace('#', '')
      if (id !== 'mehndi-rsvp' && id !== 'travel-details') return
      if (!audience) { window.location.replace(`/groom#${id}`); return }
      openPanel(id)
    }
    handle(window.location.hash)
    const onHash = () => handle(window.location.hash)
    const onOpen = (e: Event) => handle((e as CustomEvent<string>).detail)
    window.addEventListener('hashchange', onHash)
    window.addEventListener('ss-open', onOpen)
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('ss-open', onOpen) }
  }, [audience, openPanel])

  const tiles: { key: keyof typeof ICONS; title: string; body: string; href?: string; external?: boolean; panel?: Panel; wide?: boolean }[] = [
    { key: 'dress', title: t.navDress, body: t.mrDressBody, href: cfg.themesRoute },
    { key: 'makeup', title: t.navMakeup, body: t.mrMakeupBody, href: cfg.makeupRoute },
    ...(audience
      ? [
          { key: 'mehndi' as const, title: t.navMehndi, body: t.mrMehndiBody, panel: 'mehndi-rsvp' as const },
          { key: 'faq' as const, title: t.navFaq, body: t.mrFaqBody, href: cfg.faqRoute },
          { key: 'pdf' as const, title: t.mrPdfTitle, body: t.mrPdfBody, href: cfg.pdfPath, external: true, wide: audience === 'bride' },
        ]
      : []),
    ...(audience === 'groom'
      ? [{ key: 'travel' as const, title: t.mrTravelTitle, body: t.mrTravelBody, panel: 'travel-details' as const }]
      : []),
  ]

  const tileCls = 'group text-left h-full w-full rounded-2xl bg-paper-light border border-thread-border/70 hover:border-burgundy p-4 transition-colors'

  return (
    <>
      <SiteHeader audience={audience} />
      <main className="pb-16">
        <PartyHero audience={audience} />
        <HashtagMarquee audience={audience ?? 'groom'} />
        <EventDeck audience={audience} />
        <PhotoLove />

        <section id="more" className="bg-cream px-4 md:px-14 py-14 scroll-mt-16">
          <div className="max-w-xl mx-auto">
            <h2 className="font-serif text-ink text-center mb-6" style={{ fontSize: 'clamp(1.6rem, 5.5vw, 2.1rem)' }}>{t.mrHeading}</h2>
            <div className="grid grid-cols-2 gap-3">
              {tiles.map((tile, i) => {
                const inner = (
                  <>
                    <span className="w-10 h-10 rounded-full bg-burgundy/8 text-burgundy flex items-center justify-center mb-3 group-hover:bg-burgundy group-hover:text-paper-light transition-colors">
                      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[tile.key]}</svg>
                    </span>
                    <span className="block font-serif text-ink leading-tight" style={{ fontSize: '1.12rem' }}>{tile.title}</span>
                    <span className="block font-sans text-stone/80 leading-[1.45] mt-1" style={{ fontSize: '0.8rem' }}>{tile.body}</span>
                  </>
                )
                return (
                  <motion.div key={tile.key} className={tile.wide ? 'col-span-2' : ''}
                    initial={{ opacity: 0, scale: 0.85 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
                    transition={{ type: 'spring', stiffness: 220, damping: 16, delay: (i % 2) * 0.07 }}>
                    {tile.panel ? (
                      <button type="button" onClick={() => openPanel(tile.panel!)} aria-expanded={open[tile.panel]} className={tileCls}>{inner}</button>
                    ) : tile.external ? (
                      <a href={tile.href} target="_blank" rel="noopener noreferrer" className={`block ${tileCls}`}>{inner}</a>
                    ) : (
                      <Link href={tile.href!} className={`block ${tileCls}`}>{inner}</Link>
                    )}
                  </motion.div>
                )
              })}
            </div>

            {!audience && (
              <div className="mt-8 text-center">
                <p className="font-sans text-stone mb-3" style={{ fontSize: '0.95rem' }}>{t.mrWhose}</p>
                <div className="grid grid-cols-2 gap-3">
                  {(['bride', 'groom'] as const).map((a) => (
                    <Link key={a} href={`${AUDIENCE_CONFIG[a].route}#more`}
                      className="rounded-full border-2 border-burgundy text-burgundy font-sans px-3 py-3 hover:bg-burgundy hover:text-paper-light transition-colors" style={{ fontSize: '0.9rem' }}>
                      {a === 'bride' ? t.rootBrideChoice : t.rootGroomChoice}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {open['travel-details'] && <TravelDetailsSection />}
        {open['mehndi-rsvp'] && audience && <MehndiRSVPSection audience={audience} />}

        <footer className="px-7 py-10 text-center bg-paper border-t border-thread-border/60">
          <p className="font-display text-burgundy mb-2" style={{ fontSize: '2rem' }}>S&nbsp;&amp;&nbsp;S</p>
          <p className="font-sans text-stone" style={{ fontSize: '0.9rem' }}>
            {audience === 'bride' ? t.brideEventDates : t.eventDates} &middot; Pitampura, Delhi
          </p>
          {audience && (
            <Link href={AUDIENCE_CONFIG[OTHER_AUDIENCE[audience]].route}
              className="inline-block mt-4 font-sans text-stone/70 underline underline-offset-4" style={{ fontSize: '0.85rem' }}>
              {OTHER_AUDIENCE[audience] === 'bride' ? t.switchToBride : t.switchToGroom}
            </Link>
          )}
        </footer>
      </main>
      <BottomTabBar audience={audience} />
    </>
  )
}
