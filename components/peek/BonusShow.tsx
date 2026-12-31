'use client'

// One bonus game, full screen, with a button through to the next.
import { useEffect, useRef, useState } from 'react'
import { useLang } from '@/contexts/Language'
import { BONUS, useBonusText } from '@/components/peek/bonus'
import { buzz, spark } from '@/lib/haptic'

export default function BonusShow({ start, onClose }: { start: number; onClose: () => void }) {
  const { t } = useLang()
  const names = useBonusText()
  const [index, setIndex] = useState(start)
  const closeRef = useRef<HTMLButtonElement>(null)
  const { id, Game } = BONUS[index]
  const next = (index + 1) % BONUS.length

  useEffect(() => {
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => { document.body.style.overflow = overflow }
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div role="dialog" aria-modal="true" aria-label={names[id]} onPointerDownCapture={spark} className="fixed inset-0 z-[100] flex justify-center bg-[#14070f] text-white text-center">
      <div className="relative w-full max-w-[440px] h-full flex flex-col" style={{ overflow: 'clip', background: 'linear-gradient(165deg,#3d0626,#a20d55 62%,#ff5a36)' }}>
        <div aria-hidden="true" className="sunburst" />
        <div className="relative flex items-center justify-between gap-3 px-4 pt-3">
          <p className="font-sans font-semibold uppercase" style={{ fontSize: '0.7rem', letterSpacing: '0.2em' }}>{t.gzHeading} &middot; {index + 1}/{BONUS.length}</p>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t.plClose} className="h-11 w-11 flex-shrink-0 rounded-full bg-black/35 text-white" style={{ fontSize: '1.3rem' }}>&times;</button>
        </div>
        <div key={id} className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col items-center px-4">
          <div className="my-auto w-full flex flex-col items-center py-2">
            <h2 className="font-serif italic leading-none mb-4" style={{ fontSize: 'clamp(2rem,9vw,2.7rem)', textShadow: '0 3px 0 rgba(0,0,0,0.25)' }}>{names[id]}</h2>
            <Game />
          </div>
        </div>
        <div className="relative px-4 pt-2" style={{ paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }}>
          <button type="button" onClick={() => { buzz('tap'); setIndex(next) }} className="w-full min-h-[50px] font-sans font-medium text-white underline underline-offset-4" style={{ fontSize: '0.9rem' }}>
            {t.pkNext}: {names[BONUS[next].id]} &rarr;
          </button>
        </div>
      </div>
    </div>
  )
}
