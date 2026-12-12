'use client'

// Logo, guest-side switch, music and language. On phones the logo row folds
// away once you scroll, leaving just the switch.
import { useEffect, useState } from 'react'
import Link from 'next/link'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import MusicToggle from '@/components/MusicToggle'
import SideSwitch from '@/components/home/SideSwitch'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'

export default function SiteHeader({ audience }: { audience: Audience | null }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const home = audience ? AUDIENCE_CONFIG[audience].route : '/'
  const logo = (
    <Link href={home} className="font-display text-burgundy whitespace-nowrap" style={{ fontSize: '1.45rem' }}>
      S&nbsp;&amp;&nbsp;S
    </Link>
  )
  const tools = (
    <div className="flex items-center gap-2">
      <span className="scale-[0.82] origin-right"><MusicToggle /></span>
      <LanguageSwitcher variant="light" />
    </div>
  )

  return (
    <header className="fixed top-0 left-0 right-0 z-[80] bg-paper/95 backdrop-blur border-b border-thread-border/60">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <div className={`md:hidden grid transition-[grid-template-rows,opacity] duration-300 ${scrolled ? 'grid-rows-[0fr] opacity-0 pointer-events-none' : 'grid-rows-[1fr] opacity-100'}`}>
          <div className="overflow-hidden">
            <div className="flex items-center justify-between h-12">{logo}{tools}</div>
          </div>
        </div>
        <div className="flex items-center justify-between gap-4 py-1.5 md:py-2">
          <span className="hidden md:block">{logo}</span>
          <div className="flex-1 md:flex-none"><SideSwitch audience={audience} /></div>
          <span className="hidden md:block">{tools}</span>
        </div>
      </div>
    </header>
  )
}
