'use client'

// The press-play invite: full-screen scenes that build up to the wedding.
// Auto-advances; tap right/left to move, hold to pause, Esc to close. With
// reduced motion it does not auto-advance. Opened only by a guest's click.
import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import { useMusic } from '@/contexts/Music'
import Confetti from '@/components/Confetti'
import { dhol } from '@/components/story/dhol'
import { useEventText } from '@/components/home/useEventText'
import { DAY_DATES, EVENTS, VENUES } from '@/lib/events'
import { LOOK } from '@/lib/looks'
import { PALETTE_HEX } from '@/lib/palette'
import { downloadCalendar } from '@/lib/calendar'
import type { Audience } from '@/lib/audience'

const RANI = 'linear-gradient(165deg,#3d0626,#a20d55 60%,#ff5a36)'
const SUN = 'linear-gradient(165deg,#ff2e7e,#ff6a2b 60%,#ffb21e)'
const DURATIONS = [3600, 3800, 3200, 4200, 4200, 4200, 4600, 0] // 0 = stays

const slam = (delay: number, x = 0, y = 40) => ({
  initial: { opacity: 0, x, y, scale: 1.25 },
  animate: { opacity: 1, x: 0, y: 0, scale: 1 },
  transition: { type: 'spring' as const, stiffness: 190, damping: 17, delay },
})

function Couple({ photo, className }: { photo: 'gaze' | 'smile'; className: string }) {
  return (
    <motion.div initial={{ y: '45%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 90, damping: 16, delay: 0.25 }}
      className={`absolute inset-x-0 bottom-0 ${className}`}>
      <Image src={`/photos/us-${photo}-sticker.webp`} alt="Sakshi and Dr. Sahil" fill unoptimized className="object-contain object-bottom" />
    </motion.div>
  )
}

export default function StoryPlayer({ audience, onClose, onDetails }: { audience: Audience | null; onClose: () => void; onDetails: () => void }) {
  const { t } = useLang()
  const text = useEventText()
  const music = useMusic()
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const [sound, setSound] = useState(true)
  const [days, setDays] = useState(0)
  const pressedAt = useRef(0)
  const closeRef = useRef<HTMLButtonElement>(null)
  const last = DURATIONS.length - 1

  const next = useCallback(() => setIndex((i) => Math.min(i + 1, last)), [last])
  const prev = useCallback(() => setIndex((i) => Math.max(i - 1, 0)), [])

  const close = useCallback((then?: () => void) => {
    onClose()
    then?.()
  }, [onClose])

  useEffect(() => {
    const todayIST = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
    setDays(Math.max(0, Math.round((Date.parse('2027-01-20') - Date.parse(todayIST)) / 86_400_000)))
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => { document.body.style.overflow = overflow }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close, next, prev])

  // A drum hit as each scene lands.
  useEffect(() => { if (sound) dhol(index === 1 || index === last) }, [index]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleSound = () => {
    if (sound) music.pause(); else music.play()
    setSound(!sound)
  }

  const eventIndex = index - 3
  const event = EVENTS[eventIndex]
  const x = event ? text(event) : null
  const look = event ? LOOK[event.id] : null
  const ink = look && !look.dark ? 'text-ink' : 'text-white'
  const background = look?.background ?? (index === 1 || index === last ? SUN : RANI)

  return (
    <div role="dialog" aria-modal="true" aria-label={t.plPress} className="fixed inset-0 z-[100] flex justify-center bg-[#14070f]">
      <div className="relative w-full max-w-[440px] h-full overflow-hidden select-none" style={{ background }}>
        <div aria-hidden="true" className="sunburst" />

        {/* Tap zones: left third goes back, the rest forward; holding pauses. */}
        <div className="absolute inset-0 z-10 cursor-pointer"
          onPointerDown={() => { pressedAt.current = Date.now(); setHeld(true) }}
          onPointerCancel={() => setHeld(false)}
          onPointerLeave={() => setHeld(false)}
          onPointerUp={(e) => {
            setHeld(false)
            if (Date.now() - pressedAt.current > 300 || index === last) return
            const box = e.currentTarget.getBoundingClientRect()
            if (e.clientX - box.left < box.width / 3) prev(); else next()
          }} />

        <div key={index} className="absolute inset-0 flex flex-col items-center text-center px-5 pt-20 text-white">
          {index === 0 && (
            <>
              <motion.p {...slam(0.05, -220, 0)} className="font-display leading-none" style={{ fontSize: 'clamp(4rem,21vw,5.6rem)' }}>Sakshi</motion.p>
              <motion.p {...slam(0.4, 220, 0)} className="font-serif italic leading-tight text-[#FFE3A3]" style={{ fontSize: 'clamp(2rem,10vw,2.8rem)' }}>&amp; Dr. Sahil</motion.p>
              <Couple photo="gaze" className="h-[62%]" />
            </>
          )}

          {index === 1 && (
            <>
              <Confetti />
              <motion.p {...slam(0.05)} className="font-serif italic leading-[1.02]" style={{ fontSize: 'clamp(2.6rem,13vw,3.6rem)', textShadow: '0 3px 0 rgba(90,0,40,0.35)' }}>{t.plMarried}</motion.p>
              <motion.p {...slam(0.55)} className="mt-3 rounded-full bg-white text-burgundy font-sans font-semibold px-4 py-1.5 -rotate-3" style={{ fontSize: '1rem' }}>
                {t.exDaysToGo.replace('{n}', String(days))}
              </motion.p>
              <Couple photo="smile" className="h-[60%]" />
            </>
          )}

          {index === 2 && (
            <div className="my-auto pb-16 w-full">
              <motion.p {...slam(0.05)} className="font-serif italic leading-[1.05] mb-7" style={{ fontSize: 'clamp(2.6rem,13vw,3.6rem)' }}>{t.plTwoDays}</motion.p>
              <div className="grid grid-cols-2 gap-3">
                {EVENTS.map((e, i) => (
                  <motion.div key={e.id} initial={{ scale: 0, rotate: -20 }} animate={{ scale: 1, rotate: i % 2 ? 3 : -3 }} transition={{ type: 'spring', stiffness: 220, damping: 15, delay: 0.3 + i * 0.22 }}
                    className="relative aspect-square rounded-2xl overflow-hidden border-4 border-white shadow-xl">
                    <Image src={`/artwork/${text(e).chapter.art}`} alt="" fill sizes="320px" loading="eager" className="object-cover" />
                    <span className="absolute inset-x-0 bottom-0 bg-black/60 font-sans font-medium py-1.5" style={{ fontSize: '0.82rem' }}>{text(e).name}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {event && x && (
            <div className={`my-auto pb-10 w-full ${ink}`}>
              <motion.p {...slam(0)} className="font-sans font-semibold uppercase" style={{ fontSize: '0.78rem', letterSpacing: '0.2em' }}>
                {[t.itDay1, t.itDay2][DAY_DATES.indexOf(event.date)]}
              </motion.p>
              <motion.div initial={{ y: -60, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 130, damping: 15 }}
                className="relative mx-auto mt-3 w-[68%] max-h-[36vh] aspect-[4/5] rounded-t-full rounded-b-3xl overflow-hidden border-4 border-white shadow-2xl">
                <Image src={`/artwork/${x.chapter.art}`} alt="" fill sizes="800px" loading="eager" className="object-cover ken-burns" />
              </motion.div>
              <motion.p {...slam(0.25, -160, 0)} className="font-serif leading-[1.02] mt-4" style={{ fontSize: 'clamp(2.4rem,12vw,3.3rem)' }}>{x.name}</motion.p>
              <motion.p {...slam(0.55)} className="inline-block mt-2 rounded-full bg-white text-burgundy font-sans font-bold px-5 py-2 -rotate-2 shadow-lg" style={{ fontSize: 'clamp(1.2rem,6vw,1.6rem)' }}>{x.time}</motion.p>
              <motion.p {...slam(0.8)} className="font-sans font-medium mt-3" style={{ fontSize: '1rem' }}>{VENUES[event.venue].short}</motion.p>
              <motion.div {...slam(1)} className="mt-3">
                <div className="flex justify-center gap-2">
                  {x.chapter.palette.map((p) => <span key={p} className="w-7 h-7 rounded-full border-2 border-white shadow" style={{ background: PALETTE_HEX[p] }} />)}
                </div>
                <p className="font-sans mt-2 px-4 opacity-90" style={{ fontSize: '0.84rem' }}>{x.dress}</p>
              </motion.div>
            </div>
          )}

          {index === last && (
            <>
              <Confetti />
              <motion.p {...slam(0.05)} className="font-serif italic leading-none" style={{ fontSize: 'clamp(2.8rem,14vw,4rem)', textShadow: '0 3px 0 rgba(90,0,40,0.35)' }}>{t.plSee}</motion.p>
              <motion.p {...slam(0.35)} className="font-display leading-none mt-2" style={{ fontSize: 'clamp(1.7rem,8vw,2.3rem)' }}>#SakshiKoMilaKinara</motion.p>
              <Couple photo="smile" className="h-[58%]" />
              <motion.div {...slam(0.7)} className="absolute inset-x-5 bottom-5 z-20 space-y-2">
                <button type="button" onClick={() => close(onDetails)} className="w-full min-h-[52px] rounded-full bg-white text-burgundy font-sans font-semibold shadow-2xl" style={{ fontSize: '1rem' }}>{t.plDetails} &darr;</button>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => downloadCalendar()} className="min-h-[46px] rounded-full bg-burgundy text-white font-sans px-2" style={{ fontSize: '0.84rem' }}>{t.scAddCal}</button>
                  <button type="button" onClick={() => setIndex(0)} className="min-h-[46px] rounded-full bg-burgundy text-white font-sans px-2" style={{ fontSize: '0.84rem' }}>&#8635; {t.plReplay}</button>
                </div>
              </motion.div>
            </>
          )}
        </div>

        {/* Progress, sound and close sit above the tap zones. */}
        <div className="absolute top-0 inset-x-0 z-20 px-3 pt-3">
          <div className="flex gap-1" aria-hidden="true">
            {DURATIONS.map((ms, i) => (
              <span key={i} className="h-1 flex-1 rounded-full bg-black/25 overflow-hidden">
                {i < index && <span className="block h-full w-full bg-white" />}
                {i === index && (ms && !reduce
                  ? <span className="story-fill block h-full w-full bg-white" style={{ animationDuration: `${ms}ms`, animationPlayState: held ? 'paused' : 'running' }} onAnimationEnd={next} />
                  : <span className="block h-full w-full bg-white" />)}
              </span>
            ))}
          </div>
          <div className="flex justify-end gap-2 mt-2.5">
            <button type="button" onClick={toggleSound} aria-pressed={sound} className="h-10 rounded-full bg-black/35 text-white font-sans px-3.5" style={{ fontSize: '0.78rem' }}>
              {sound ? '🔊' : '🔇'} {t.plSound}
            </button>
            <button ref={closeRef} type="button" onClick={() => close()} aria-label={t.plClose} className="h-10 w-10 rounded-full bg-black/35 text-white" style={{ fontSize: '1.3rem' }}>&times;</button>
          </div>
        </div>

        {index === 0 && <p className="absolute bottom-3 inset-x-6 z-[5] text-center font-sans text-white rounded-full bg-black/45 py-1.5" style={{ fontSize: '0.75rem' }}>{t.plHint}</p>}
      </div>
    </div>
  )
}
