'use client'

// The arrival: a curtain with the couple's names that parts by itself into
// fireworks. The opening is pure CSS, so it never waits for the page's code; a
// tap hurries it along. Once per visit, and not for guests following a link to
// a particular section (see the script in app/layout.tsx, which adds ss-seen).
// On "/" it stays closed until the guest says whose guest they are.
import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useLang } from '@/contexts/Language'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'
import { saveSide } from '@/lib/savedSide'
import { buzz } from '@/lib/haptic'
import Party from '@/components/fx/Party'
import Toran from '@/components/fx/Toran'

const SEEN_KEY = 'ss-curtain'
const OPENS_AT = 1900 // ms, matches --ss-open in globals.css
const LAG = 250 // the drapes ease in, so the fireworks wait until there is a gap

// Moving between pages keeps this module alive: don't replay.
let shown = false
// Set by a tap on a choice, so the curtain parts at once instead of waiting.
let parting = false

function remember() {
  try { sessionStorage.setItem(SEEN_KEY, '1') } catch { /* storage blocked */ }
}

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

  const [ask, setAsk] = useState(() => audience === null && !shown)

  const skip = useCallback(() => {
    ref.current?.getAnimations?.({ subtree: true }).forEach((a) => {
      if (Number(a.currentTime ?? 0) < OPENS_AT) a.currentTime = OPENS_AT
    })
    finishIn(LAG)
  }, [finishIn])

  useEffect(() => {
    if (done) return
    if (document.documentElement.classList.contains('ss-seen')) { setDone(true); return }
    if (ask) return
    remember()
    const pending = timers
    if (parting) {
      parting = false
      skip()
    } else {
      const played = Number(ref.current?.getAnimations?.()[0]?.currentTime ?? 0)
      finishIn(Math.max(0, OPENS_AT + LAG - played))
    }
    return () => pending.current.forEach(clearTimeout)
  }, [done, ask, finishIn, skip])

  const choose = (side: Audience) => { buzz('good'); parting = true; saveSide(side); remember() }
  const justLooking = () => { parting = true; setAsk(false) }

  if (done) return null

  return (
    <>
      <div ref={ref} aria-hidden={ask ? undefined : true} role={ask ? 'dialog' : undefined} aria-label={ask ? t.svSideTitle : undefined}
        onClick={ask ? undefined : skip} className={`ss-curtain ${ask ? 'ss-ask' : ''} fixed inset-0 z-[100] overflow-hidden text-center`}>
        <div className="ss-drape ss-drape-l" />
        <div className="ss-drape ss-drape-r" />
        <div className="ss-curtain-words absolute inset-0">
          <div className="absolute inset-x-0 top-0"><Toran id="toran-curtain" /></div>
          <div className="h-full flex flex-col items-center justify-center px-6" style={{ color: '#FFF3E0' }}>
            <span className="ss-write font-display leading-[1.15] px-4" style={{ animationDelay: '0.1s', color: '#FFD97A', fontSize: ask ? 'min(clamp(3.6rem, 19vw, 7rem), 12vh)' : 'clamp(4rem, 21vw, 8rem)' }}>Sakshi</span>
            <span className="ss-rise font-serif italic leading-none" style={{ animationDelay: '0.55s', fontSize: '2.2rem' }}>&amp;</span>
            <span className="ss-write font-display leading-[1.15] px-4" style={{ animationDelay: '0.7s', color: '#FFD97A', fontSize: ask ? 'min(clamp(3rem, 16vw, 6rem), 10vh)' : 'clamp(3.4rem, 17vw, 7rem)' }}>Dr. Sahil</span>
            <span className="ss-rise mt-5 h-px w-28" style={{ animationDelay: '1s', background: 'linear-gradient(90deg, transparent, #FFD97A, transparent)' }} />
            <span className="ss-rise font-sans font-bold uppercase mt-4" style={{ animationDelay: '1.05s', fontSize: '0.78rem', letterSpacing: '0.18em' }}>
              {audience === 'bride' ? t.brideEventDates : t.eventDates}
            </span>
            <span className="ss-rise font-serif italic mt-1" style={{ animationDelay: '1.15s', fontSize: '1.2rem' }}>{t.city}</span>
            {ask && (
              <div className="ss-rise w-full max-w-xs mt-6" style={{ animationDelay: '1.3s' }}>
                <p className="font-serif italic" style={{ fontSize: '1.45rem' }}>{t.svSideTitle}</p>
                <div className="grid grid-cols-2 gap-2 mt-2.5">
                  {(['bride', 'groom'] as const).map((side) => (
                    <Link key={side} href={AUDIENCE_CONFIG[side].route} onClick={() => choose(side)}
                      className="min-h-[60px] rounded-2xl bg-white text-burgundy flex flex-col items-center justify-center leading-tight px-2 shadow-lg active:scale-95 transition-transform">
                      <span className="font-sans font-bold" style={{ fontSize: '0.95rem' }}>{side === 'bride' ? t.swSakshi : t.swSahil}</span>
                      <span className="font-sans text-stone" style={{ fontSize: '0.72rem' }}>{side === 'bride' ? t.svGharati : t.svBaraati}</span>
                    </Link>
                  ))}
                </div>
                <button type="button" onClick={justLooking} className="mt-2 min-h-[44px] px-4 font-sans underline underline-offset-4" style={{ fontSize: '0.86rem' }}>{t.swLooking}</button>
              </div>
            )}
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
