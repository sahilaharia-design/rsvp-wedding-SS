'use client'

// The press-play invite: full-screen scenes that build up to the wedding, cut to
// the music (two bars a scene). Auto-advances; tap right/left to move, hold to
// pause, Esc to close. With reduced motion it does not auto-advance.
import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { motion, useReducedMotion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import { BAR_SECONDS, BEAT_SECONDS as BEAT, useMusic } from '@/contexts/Music'
import Party from '@/components/fx/Party'
import { useGameCopy } from '@/components/peek/copy'
import { useEventText } from '@/components/home/useEventText'
import { DAY_DATES, EVENTS, VENUES } from '@/lib/events'
import { daysToGo } from '@/lib/countdown'
import { LOOK } from '@/lib/looks'
import { PALETTE_HEX } from '@/lib/palette'
import { downloadCalendar } from '@/lib/calendar'
import type { Audience } from '@/lib/audience'

const RANI = 'linear-gradient(165deg,#3d0626,#a20d55 60%,#ff5a36)'
const SUN = 'linear-gradient(165deg,#ff2e7e,#ff6a2b 60%,#ffb21e)'
const FINALE = 'linear-gradient(180deg,#c31250 50%,#ff5a36)'
const SCENE = BAR_SECONDS * 2 * 1000
const DURATIONS = [SCENE, SCENE, SCENE, SCENE, SCENE, SCENE, SCENE, 0] // 0 = stays
const CORNERS = ['left-1 top-[14%] -rotate-12', 'right-1 top-[20%] rotate-12', 'left-3 top-[40%] rotate-6', 'right-3 top-[46%] -rotate-6']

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
  const games = useGameCopy()
  const music = useMusic()
  const reduce = useReducedMotion()
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const [sound, setSound] = useState(true)
  const [days, setDays] = useState(0)
  const [waited, setWaited] = useState(false)
  const pressedAt = useRef(0)
  const startedAt = useRef({ x: 0, y: 0 })
  const holdTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Hold the first scene until the track is actually playing (or give up).
  const running = !held && (music.playing || !sound || waited)
  const closeRef = useRef<HTMLButtonElement>(null)
  const last = DURATIONS.length - 1

  // Moving by hand also moves the track, so the beat stays with the scene.
  const { seek, play, pause, position, playing } = music
  const go = useCallback((to: number) => {
    const scene = Math.max(0, Math.min(to, last))
    setIndex(scene)
    seek(scene * BAR_SECONDS * 2)
  }, [last, seek])
  const next = useCallback(() => go(index + 1), [go, index])
  const prev = useCallback(() => go(index - 1), [go, index])

  // With sound on, the song's clock changes the scene, so cuts land on the beat
  // even on a slow phone. Muted, the progress bar's animation does it instead.
  const followSong = sound && playing && !reduce
  useEffect(() => {
    if (!followSong || held) return
    const id = setInterval(() => {
      const scene = Math.min(Math.floor((position() + 0.05) / (BAR_SECONDS * 2)), last)
      setIndex((n) => (scene > n ? n + 1 : n))
    }, 80)
    return () => clearInterval(id)
  }, [followSong, held, position, last])

  const close = useCallback((then?: () => void) => {
    onClose()
    then?.()
  }, [onClose])

  useEffect(() => {
    setDays(daysToGo())
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    seek(0)
    const giveUp = setTimeout(() => setWaited(true), 1500)
    return () => { document.body.style.overflow = overflow; clearTimeout(giveUp) }
  }, [seek])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [close, next, prev])

  const toggleSound = () => {
    if (sound) pause(); else { seek(index * BAR_SECONDS * 2); play() }
    setSound(!sound)
  }

  const release = () => {
    clearTimeout(holdTimer.current)
    if (held) { setHeld(false); if (sound) play() }
  }

  const eventIndex = index - 3
  const event = EVENTS[eventIndex]
  const x = event ? text(event) : null
  const look = event ? LOOK[event.id] : null
  const ink = look && !look.dark ? 'text-ink' : 'text-white'
  const background = look?.background ?? (index === 1 ? SUN : index === last ? FINALE : RANI)

  return (
    <div role="dialog" aria-modal="true" aria-label={t.plPress} className="fixed inset-0 z-[100] flex justify-center bg-[#14070f]">
      <div className="relative w-full max-w-[440px] h-full overflow-hidden select-none" style={{ overflow: 'clip', background }}>
        <div aria-hidden="true" className="sunburst" />
        {index === 0 && (
          <motion.div initial={{ scale: 1.18 }} animate={{ scale: 1 }} transition={{ duration: BAR_SECONDS * 2, ease: 'easeOut' }} className="absolute inset-0">
            <Image src="/photos/us-hall-gaze.jpg" alt="Sakshi and Dr. Sahil beneath a floral arch" fill priority sizes="900px" className="object-cover" />
            <div aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(to top, rgba(70,4,36,0.96) 0%, rgba(70,4,36,0.7) 24%, rgba(70,4,36,0) 46%)' }} />
          </motion.div>
        )}

        {/* Tap zones: left third goes back, the rest forward; holding pauses. */}
        {/* Swiping works too: left and right move, down closes. */}
        <div className="absolute inset-0 z-10 cursor-pointer touch-none" style={{ WebkitTouchCallout: 'none' }}
          onPointerDown={(e) => {
            pressedAt.current = Date.now()
            startedAt.current = { x: e.clientX, y: e.clientY }
            holdTimer.current = setTimeout(() => { setHeld(true); pause() }, 280)
          }}
          onPointerCancel={release}
          onPointerLeave={release}
          onPointerUp={(e) => {
            release()
            const dx = e.clientX - startedAt.current.x
            const dy = e.clientY - startedAt.current.y
            if (dy > 90 && dy > Math.abs(dx)) { close(); return }
            if (Math.abs(dx) > 40) { if (dx < 0) next(); else prev(); return }
            if (Date.now() - pressedAt.current >= 280 || index === last) return
            const box = e.currentTarget.getBoundingClientRect()
            if (e.clientX - box.left < box.width / 3) prev(); else next()
          }} />

        {/* Confetti in the colours of the scene. It falls behind the words so they
            stay readable; only the finale's photo needs it on top. */}
        <Party key={`fx-${index}`} className={index === last ? 'absolute inset-0 z-[15]' : 'absolute inset-0'}
          theme={event ? event.id : index === last ? 'legacy' : 'party'}
          rain={event ? 16 : index === 0 ? 14 : 22} cannons={index > 0} />
        {!reduce && <motion.div key={`flash-${index}`} aria-hidden="true" initial={{ opacity: 0.75 }} animate={{ opacity: 0 }} transition={{ duration: 0.4 }} className="absolute inset-0 z-[16] bg-white pointer-events-none" />}

        <div key={index} className="absolute inset-0 flex flex-col items-center text-center px-5 pt-[4.5rem] text-white">
          {index === 0 && (
            <div className="mt-auto pb-14" style={{ textShadow: '0 3px 14px rgba(40,0,20,0.8)' }}>
              <motion.p {...slam(0.05, -220, 0)} className="font-display leading-none" style={{ fontSize: 'clamp(4rem,21vw,5.6rem)' }}>Sakshi</motion.p>
              <motion.p {...slam(BEAT, 220, 0)} className="font-serif italic leading-tight text-[#FFE3A3]" style={{ fontSize: 'clamp(2rem,10vw,2.8rem)' }}>&amp; Dr. Sahil</motion.p>
              <motion.p {...slam(BEAT * 2)} className="font-display leading-none mt-2" style={{ fontSize: 'clamp(1.5rem,7vw,2rem)' }}>#SakshiKoMilaKinara</motion.p>
            </div>
          )}

          {index === 1 && (
            <>
              <motion.p {...slam(0.05)} className="font-serif italic leading-[1.02]" style={{ fontSize: 'clamp(2.6rem,13vw,3.6rem)', textShadow: '0 3px 0 rgba(90,0,40,0.35)' }}>{t.plMarried}</motion.p>
              <motion.p {...slam(0.55)} className="mt-3 rounded-full bg-white text-burgundy font-sans font-semibold px-4 py-1.5 -rotate-3" style={{ fontSize: '1rem' }}>
                {days === 1 ? t.exOneDay : t.exDaysToGo.replace('{n}', String(days))}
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

          {event && x && look && (
            <div className={`my-auto pb-3 w-full ${ink}`}>
              {look.stickers.map((sticker, i) => (
                <motion.span key={sticker} aria-hidden="true" initial={{ scale: 0, rotate: -60 }} animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 11, delay: BEAT * (i + 1) }}
                  className={`absolute ${CORNERS[i]}`} style={{ fontSize: 'clamp(2.2rem,11vw,3rem)' }}>
                  <span className="beat block">{sticker}</span>
                </motion.span>
              ))}
              <motion.p {...slam(0)} className="font-sans font-semibold uppercase" style={{ fontSize: '0.78rem', letterSpacing: '0.2em' }}>
                {[t.itDay1, t.itDay2][DAY_DATES.indexOf(event.date)]}
              </motion.p>
              <motion.div initial={{ y: -60, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: 'spring', stiffness: 130, damping: 15 }}
                className="relative mx-auto mt-2 h-[clamp(110px,27svh,270px)] max-w-[68%] aspect-[4/5] rounded-t-full rounded-b-3xl overflow-hidden border-4 border-white shadow-2xl">
                <Image src={`/artwork/${x.chapter.art}`} alt="" fill sizes="800px" loading="eager" className="object-cover ken-burns" />
              </motion.div>
              <motion.p {...slam(0.25, -160, 0)} className="font-serif leading-[1.02] mt-[1.6svh]" style={{ fontSize: 'clamp(1.9rem,min(12vw,6.4svh),3.3rem)' }}>{x.name}</motion.p>
              <motion.p {...slam(BEAT)} className="font-sans font-bold text-[#FFE3A3] mb-1" style={{ fontSize: '0.98rem' }}>{games[event.id].hype}</motion.p>
              <motion.div {...slam(0.55)} className="mt-[0.8svh]">
                <span className="beat inline-block rounded-full bg-white text-burgundy font-sans font-bold px-5 py-2 -rotate-2 shadow-lg" style={{ fontSize: 'clamp(1.2rem,6vw,1.6rem)' }}>{x.time}</span>
              </motion.div>
              <motion.p {...slam(0.8)} className="font-sans font-medium mt-[1.2svh]" style={{ fontSize: '1rem' }}>{VENUES[event.venue].short}</motion.p>
              <motion.div {...slam(1)} className="mt-[1.2svh]">
                <div className="flex justify-center gap-2">
                  {x.chapter.palette.map((p) => <span key={p} className="w-7 h-7 rounded-full border-2 border-white shadow" style={{ background: PALETTE_HEX[p] }} />)}
                </div>
                <p className="font-sans mt-2 px-4 opacity-90" style={{ fontSize: '0.84rem' }}>{x.dress}</p>
              </motion.div>
            </div>
          )}

          {index === last && (
            <>
              <div className="absolute inset-x-0 top-0 h-[66%]" style={{ maskImage: 'linear-gradient(to bottom, #000 68%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, #000 68%, transparent)' }}>
                <Image src="/photos/us-hall-smile.jpg" alt="Sakshi and Dr. Sahil smiling beneath a floral arch" fill sizes="900px" className="object-cover object-[50%_20%]" />
                <div aria-hidden="true" className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.45), rgba(0,0,0,0) 20%)' }} />
              </div>
              <div className="absolute inset-x-5 bottom-5 z-20 space-y-2">
                <motion.p {...slam(0.05)} className="font-serif italic leading-none" style={{ fontSize: 'clamp(2.8rem,14vw,4rem)', textShadow: '0 3px 0 rgba(90,0,40,0.45)' }}>{t.plSee}</motion.p>
                <motion.p {...slam(BEAT)} className="font-display leading-none pb-2" style={{ fontSize: 'clamp(1.7rem,8vw,2.3rem)' }}>#SakshiKoMilaKinara</motion.p>
                <motion.div {...slam(BEAT * 2)} className="space-y-2">
                  <button type="button" onClick={() => close(onDetails)} className="beat w-full min-h-[52px] rounded-full bg-white text-burgundy font-sans font-semibold shadow-2xl" style={{ fontSize: '1rem' }}>{t.plDetails} &darr;</button>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => downloadCalendar()} className="min-h-[46px] rounded-full bg-burgundy text-white font-sans px-2" style={{ fontSize: '0.84rem' }}>{t.scAddCal}</button>
                    <button type="button" onClick={() => go(0)} className="min-h-[46px] rounded-full bg-burgundy text-white font-sans px-2" style={{ fontSize: '0.84rem' }}>&#8635; {t.plReplay}</button>
                  </div>
                </motion.div>
              </div>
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
                  ? <span className="story-fill block h-full w-full bg-white" style={{ animationDuration: `${ms}ms`, animationPlayState: running ? 'running' : 'paused' }} onAnimationEnd={followSong ? undefined : () => setIndex((n) => Math.min(n + 1, last))} />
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
