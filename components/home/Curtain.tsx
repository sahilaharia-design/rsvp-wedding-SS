'use client'

// The arrival: a curtain with the couple's names that parts by itself into
// fireworks. The opening is pure CSS, so it never waits for the page's code; a
// tap hurries it along. Once per visit, and not for guests following a link to
// a particular section (see the script in app/layout.tsx, which adds ss-seen).
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from '@/contexts/Language'
import type { Audience } from '@/lib/audience'
import Party from '@/components/fx/Party'
import Toran from '@/components/fx/Toran'

const SEEN_KEY = 'ss-curtain'
const OPENS_AT = 1900 // ms, matches --ss-open in globals.css
const LAG = 250 // the drapes ease in, so the fireworks wait until there is a gap

// Moving between pages keeps this module alive: don't replay.
let shown = false

export default function Curtain({ audience }: { audience: Audience | null }) {
  const { t } = useLang()
  const ref = useRef<HTMLDivElement>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const [burst, setBurst] = useState(false)
  const [done, setDone] = useState(() => shown)

  // Fireworks as the curtain parts, then clear everything away.
  const finishIn = useCallback((ms: number) => {
    timers.current.forEach(clearTimeout)
    timers.current = [
      setTimeout(() => { shown = true; setBurst(true) }, ms),
      setTimeout(() => setDone(true), ms + 4200),
    ]
  }, [])

  useEffect(() => {
    if (done) return
    if (document.documentElement.classList.contains('ss-seen')) { setDone(true); return }
    try { sessionStorage.setItem(SEEN_KEY, '1') } catch { /* storage blocked */ }
    const played = Number(ref.current?.getAnimations?.()[0]?.currentTime ?? 0)
    finishIn(Math.max(0, OPENS_AT + LAG - played))
    const pending = timers
    return () => pending.current.forEach(clearTimeout)
  }, [done, finishIn])

  const skip = () => {
    ref.current?.getAnimations?.({ subtree: true }).forEach((a) => {
      if (Number(a.currentTime ?? 0) < OPENS_AT) a.currentTime = OPENS_AT
    })
    finishIn(LAG)
  }

  if (done) return null

  return (
    <>
      <div ref={ref} aria-hidden="true" onClick={skip} className="ss-curtain fixed inset-0 z-[100] overflow-hidden text-center">
        <div className="ss-drape ss-drape-l" />
        <div className="ss-drape ss-drape-r" />
        <div className="ss-curtain-words absolute inset-0">
          <div className="absolute inset-x-0 top-0"><Toran id="toran-curtain" /></div>
          <div className="h-full flex flex-col items-center justify-center px-6" style={{ color: '#FFF3E0' }}>
            <span className="ss-write font-display leading-[1.15] px-4" style={{ animationDelay: '0.1s', color: '#FFD97A', fontSize: 'clamp(4rem, 21vw, 8rem)' }}>Sakshi</span>
            <span className="ss-rise font-serif italic leading-none" style={{ animationDelay: '0.55s', fontSize: '2.2rem' }}>&amp;</span>
            <span className="ss-write font-display leading-[1.15] px-4" style={{ animationDelay: '0.7s', color: '#FFD97A', fontSize: 'clamp(3.4rem, 17vw, 7rem)' }}>Dr. Sahil</span>
            <span className="ss-rise mt-5 h-px w-28" style={{ animationDelay: '1s', background: 'linear-gradient(90deg, transparent, #FFD97A, transparent)' }} />
            <span className="ss-rise font-sans font-bold uppercase mt-4" style={{ animationDelay: '1.05s', fontSize: '0.78rem', letterSpacing: '0.18em' }}>
              {audience === 'bride' ? t.brideEventDates : t.eventDates}
            </span>
            <span className="ss-rise font-serif italic mt-1" style={{ animationDelay: '1.15s', fontSize: '1.2rem' }}>{t.city}</span>
          </div>
        </div>
      </div>
      {burst && (
        <div className="ss-burst fixed inset-0 z-[101] pointer-events-none">
          <Party theme="legacy" cannons />
        </div>
      )}
    </>
  )
}
