'use client'

// Outfits and makeup live on each side's own pages, and "/" has none: ask whose
// guest this is, then go to that side's page.
import { useEffect } from 'react'
import Link from 'next/link'
import { useLang } from '@/contexts/Language'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'
import { saveSide } from '@/lib/savedSide'

// `hash` is the celebration asked about ("#romance"), or '' for the whole page.
export interface SideAsk { page: 'themes' | 'makeup'; hash: string }

export default function SidePicker({ page, hash, onClose }: SideAsk & { onClose: () => void }) {
  const { t } = useLang()
  useEffect(() => {
    const was = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = was; window.removeEventListener('keydown', onKey) }
  }, [onClose])

  const choose = (side: Audience) => {
    saveSide(side)
    // The next page replaces the history entry added for this sheet (see
    // useBackToClose), so drop its mark: otherwise it would go "back" and
    // cancel the move.
    window.history.replaceState({}, '')
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={t.svSideTitle} className="fixed inset-0 z-[80] flex items-end md:items-center justify-center">
      <button type="button" aria-label={t.plClose} onClick={onClose} className="absolute inset-0 bg-ink/60" />
      <div className="relative w-full max-w-md rounded-t-3xl md:rounded-3xl bg-paper-light px-5 pt-5 text-center shadow-2xl"
        style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom))' }}>
        <p className="font-sans font-medium uppercase text-burgundy" style={{ fontSize: '0.72rem', letterSpacing: '0.14em' }}>{page === 'makeup' ? t.navMakeup : t.navDress}</p>
        <h2 className="font-serif text-ink leading-tight mt-1" style={{ fontSize: '1.6rem' }}>{t.svSideTitle}</h2>
        <div className="grid grid-cols-2 gap-2 mt-4">
          {(['bride', 'groom'] as const).map((side) => (
            <Link key={side} replace href={`${AUDIENCE_CONFIG[side][page === 'makeup' ? 'makeupRoute' : 'themesRoute']}${hash}`} onClick={() => choose(side)}
              className="min-h-[60px] rounded-2xl bg-burgundy text-paper-light flex flex-col items-center justify-center leading-tight px-2 active:scale-95 transition-transform">
              <span className="font-sans font-bold" style={{ fontSize: '0.95rem' }}>{side === 'bride' ? t.swSakshi : t.swSahil}</span>
              <span className="font-sans opacity-80" style={{ fontSize: '0.72rem' }}>{side === 'bride' ? t.svGharati : t.svBaraati}</span>
            </Link>
          ))}
        </div>
        <button type="button" onClick={onClose} className="mt-2 min-h-[44px] px-5 font-sans text-stone underline underline-offset-4" style={{ fontSize: '0.86rem' }}>{t.plClose}</button>
      </div>
    </div>
  )
}
