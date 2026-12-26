'use client'

// Persistent site-wide bottom navigation — mounted on every guest-facing
// page (home, themes, makeup) so the four key destinations are always one
// tap away, the way a "proper website" should feel, not just a single
// scroll-driven page. Always visible (unlike the old StickyCTA it
// replaces) — this is navigation, not a contextual nudge, so it doesn't
// hide/show based on scroll position.
//
// Schedule, Venues and Mehndi are anchors on the home page: from there a tab scrolls
// (or opens the form); from another page it navigates to `<home>#<anchor>`.
// `audience` is null on "/".
//
// Each tab has an icon, the one for the part of the home page being read is
// lit, and the bar steps aside while the phone keyboard is up.
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { useLang } from '@/contexts/Language'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'
import { useTyping } from '@/lib/useTyping'

const ICONS = {
  home: <path d="M4 11l8-7 8 7M6 10v10h4v-6h4v6h4V10" />,
  schedule: <path d="M4 7a2 2 0 012-2h12a2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 10h16M8 3v4M16 3v4" />,
  venues: <><path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  dress: <path d="M9 3l3 3 3-3 3 3-2 4 3 11H5l3-11-2-4z" />,
  mehndi: <path d="M12 21c-4 0-6-3-6-7V8a1.5 1.5 0 013 0v4V5a1.5 1.5 0 013 0v6V4.5a1.5 1.5 0 013 0V11V7a1.5 1.5 0 013 0v8c0 4-2 6-6 6z" />,
  more: <path d="M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z" />,
}

// Home page blocks in the order they appear. The last one whose top has passed
// the middle of the screen is the one being read.
const SPY = ['schedule', 'venues', 'more', 'travel-details', 'mehndi-rsvp', 'games']

interface Tab {
  icon: keyof typeof ICONS
  label: string
  href: string
  anchorId?: string
}

export default function BottomTabBar({ audience, onWear }: { audience: Audience | null; onWear?: (hash: string) => void }) {
  const { t } = useLang()
  const pathname = usePathname()
  const config = AUDIENCE_CONFIG[audience ?? 'bride']
  const home = audience ? config.route : '/'

  const tabs: Tab[] = [
    { icon: 'home', label: t.navHome, href: home },
    { icon: 'schedule', label: t.navSchedule, href: `${home}#schedule`, anchorId: 'schedule' },
    { icon: 'venues', label: t.navVenues, href: `${home}#venues`, anchorId: 'venues' },
    { icon: 'dress', label: t.navTabDress, href: config.themesRoute },
    audience
      ? { icon: 'mehndi', label: t.navMehndi, href: `${home}#mehndi-rsvp`, anchorId: 'mehndi-rsvp' }
      : { icon: 'more', label: t.navMore, href: '/#more', anchorId: 'more' },
  ]

  const typing = useTyping()
  // Which home page block is on screen; '' is the top of the page.
  const [reading, setReading] = useState('')
  useEffect(() => {
    if (pathname !== home) return
    const check = () => {
      let at = ''
      for (const id of SPY) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.45) at = id
      }
      setReading(at)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [pathname, home])

  const onTabClick = useCallback(
    (tab: Tab) => (e: React.MouseEvent) => {
      if (tab.icon === 'dress' && onWear) { e.preventDefault(); onWear(''); return }
      if (pathname !== home) return
      if (tab.href === home) {
        e.preventDefault()
        window.scrollTo({ top: 0, behavior: 'smooth' })
        return
      }
      if (!tab.anchorId) return
      e.preventDefault()
      if (tab.anchorId === 'mehndi-rsvp') window.dispatchEvent(new CustomEvent('ss-open', { detail: '#mehndi-rsvp' }))
      else document.getElementById(tab.anchorId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    },
    [pathname, home, onWear]
  )

  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 z-[70] bg-paper/95 backdrop-blur border-t border-thread-border/60 transition-transform duration-200 ${typing ? 'translate-y-full pointer-events-none' : ''}`}
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      aria-label={t.navAria}
    >
      <div className="max-w-md mx-auto grid grid-cols-5">
        {tabs.map((tab) => {
          const onHome = pathname === home
          const active = tab.href === home
            ? onHome && !reading
            : tab.anchorId ? onHome && reading === tab.anchorId : pathname === tab.href
          return (
            <Link
              key={tab.icon}
              href={tab.href}
              onClick={onTabClick(tab)}
              aria-current={active ? 'true' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[58px] px-0.5 touch-manipulation select-none transition-[color,transform] duration-150 active:scale-90 ${active ? 'text-burgundy' : 'text-stone'}`}
            >
              <span className={`flex items-center justify-center w-11 h-7 rounded-full transition-colors duration-200 ${active ? 'bg-[#FFD84D]' : ''}`}>
                <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth={active ? 1.9 : 1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[tab.icon]}</svg>
              </span>
              <span className={`font-sans text-center leading-tight ${active ? 'font-medium' : ''}`} style={{ fontSize: '0.72rem' }}>
                {tab.label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
