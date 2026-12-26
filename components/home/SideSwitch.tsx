'use client'

// Whose guest you are, always visible and always reversible: Everyone ("/"),
// Sakshi's side ("/bride") or Dr. Sahil's side ("/groom").
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import type { Audience } from '@/lib/audience'
import { clearSide } from '@/lib/savedSide'

export default function SideSwitch({ audience }: { audience: Audience | null }) {
  const { t } = useLang()
  // On a sub-page (outfits, FAQ, makeup) switching sides stays on that page.
  const sub = usePathname().match(/^\/(?:bride|groom)(\/(?:themes|faq|makeup))$/)?.[1] ?? ''
  const options = [
    { key: null, href: '/', label: t.swEveryone },
    { key: 'bride', href: `/bride${sub}`, label: t.swSakshi },
    { key: 'groom', href: `/groom${sub}`, label: t.swSahil },
  ]

  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <span className="font-sans text-stone whitespace-nowrap hidden sm:inline" style={{ fontSize: '0.78rem' }}>{t.swLabel}</span>
      <nav aria-label={t.swLabel} className="flex-1 grid grid-cols-3 rounded-full bg-ink/8 p-0.5 sm:w-[21rem]">
        {options.map((o) => {
          const on = audience === o.key
          return (
            <Link key={o.href} href={o.href} onClick={o.key === null ? clearSide : undefined} aria-current={on ? 'page' : undefined}
              className={`relative flex items-center justify-center min-h-[40px] md:min-h-[34px] rounded-full font-sans px-1 touch-manipulation whitespace-nowrap transition-colors ${on ? 'text-paper-light' : 'text-ink/70 hover:text-ink'}`}
              style={{ fontSize: '0.8rem' }}>
              {on && <motion.span initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="absolute inset-0 rounded-full bg-burgundy" />}
              <span className="relative">{o.label}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
