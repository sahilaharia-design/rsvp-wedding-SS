'use client'

// A banner that rises above the tab bar once a guest scrolls past the first
// screen without finishing the games. One tap starts the next game; the cross
// hides it for the rest of the visit.
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import { EVENTS, type EventId } from '@/lib/events'

const OFF_KEY = 'ss-nudge-off'

interface Props {
  played: EventId[]
  /** True while a game or the story is already on screen. */
  busy: boolean
  /** Index into EVENTS of the game to start. */
  onPlay: (index: number) => void
}

export default function PlayNudge({ played, busy, onPlay }: Props) {
  const { t } = useLang()
  const [pastHero, setPastHero] = useState(false)
  const [off, setOff] = useState(true)

  useEffect(() => {
    try { setOff(sessionStorage.getItem(OFF_KEY) === '1') } catch { setOff(false) }
  }, [])

  // Past the first screen = its bottom edge is above the top of the window.
  useEffect(() => {
    const hero = document.getElementById('hero')
    if (!hero) return
    let timer: ReturnType<typeof setTimeout> | undefined
    const io = new IntersectionObserver(([entry]) => {
      clearTimeout(timer)
      if (entry.isIntersecting) { setPastHero(false); return }
      const gone = entry.boundingClientRect.bottom < 0
      timer = setTimeout(() => setPastHero(gone), gone ? 900 : 0)
    })
    io.observe(hero)
    return () => { io.disconnect(); clearTimeout(timer) }
  }, [])

  const left = EVENTS.length - played.length
  const nextIndex = EVENTS.findIndex((e) => !played.includes(e.id))
  const show = pastHero && !off && !busy && left > 0

  const dismiss = () => {
    setOff(true)
    try { sessionStorage.setItem(OFF_KEY, '1') } catch { /* storage blocked */ }
  }

  return (
    <AnimatePresence>
      {show && (
        <motion.div role="region" aria-label={t.pkNudgeTitle}
          initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className="fixed inset-x-3 z-[65] mx-auto max-w-md" style={{ bottom: 'calc(68px + env(safe-area-inset-bottom))' }}>
          <div className="flex items-center gap-3 rounded-2xl border-2 border-[#FFD97A] pl-4 pr-2 py-2.5 shadow-2xl text-[#FFF3E0]" style={{ background: 'linear-gradient(135deg, #d6115f, #8e0c4e)' }}>
            <span aria-hidden="true" className="text-2xl leading-none">🎮</span>
            <div className="min-w-0 flex-1">
              <p className="font-serif italic leading-tight" style={{ fontSize: '1.05rem' }}>{t.pkNudgeTitle}</p>
              <p className="font-sans leading-snug opacity-90" style={{ fontSize: '0.74rem' }}>{left === EVENTS.length ? t.pkNudgeBody : t.pkNudgeLeft.replace('{n}', String(left))}</p>
            </div>
            <button type="button" onClick={() => onPlay(nextIndex)} className="soft-pulse shrink-0 rounded-full bg-[#FFD97A] text-burgundy font-sans font-bold px-4 min-h-[44px] touch-manipulation" style={{ fontSize: '0.86rem' }}>
              {t.pkPlay} &rarr;
            </button>
            <button type="button" onClick={dismiss} aria-label={t.pkNudgeClose} className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-[#FFF3E0]/80 hover:bg-white/10" style={{ fontSize: '1.2rem' }}>
              &times;
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
