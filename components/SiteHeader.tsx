'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import LanguageSwitcher from '@/components/LanguageSwitcher'
import MusicToggle from '@/components/MusicToggle'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'

// Just the monogram, music and language. Everything else lives in the tab bar.
export default function SiteHeader({ audience }: { audience: Audience | null }) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`fixed top-0 left-0 right-0 z-[80] transition-colors duration-500 ${scrolled ? 'bg-paper/95 backdrop-blur border-b border-thread-border/50' : 'bg-transparent'}`}>
      <div className="max-w-6xl mx-auto px-5 md:px-14 py-2.5 flex items-center justify-between">
        <Link href={audience ? AUDIENCE_CONFIG[audience].route : '/'}
          className={`font-display ${scrolled ? 'text-burgundy' : 'text-paper-light'}`} style={{ fontSize: '1.4rem' }}>
          S&nbsp;&amp;&nbsp;S
        </Link>
        <div className="flex items-center gap-2">
          <MusicToggle />
          <LanguageSwitcher variant={scrolled ? 'light' : 'dark'} />
        </div>
      </div>
    </header>
  )
}
