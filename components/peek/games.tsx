'use client'

// One small tap-only game per celebration. Each calls onDone() when the guest
// has had their turn; GameShow says what to do and moves them on.
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import { BEAT_SECONDS, useMusic } from '@/contexts/Music'
import Party from '@/components/fx/Party'
import { useSide } from '@/lib/side'
import { buzz } from '@/lib/haptic'

interface GameProps { onDone: () => void }

const pill = 'min-h-[46px] rounded-full bg-white text-burgundy font-sans font-bold px-6 shadow-xl'
const status = 'font-sans font-semibold text-white min-h-[24px] mt-3'

/* ── Mehndi: find the S hidden in the henna ─────────────────────────────── */
const HENNA = '#7b2d14'
const around = (n: number, offset = 0) => Array.from({ length: n }, (_, i) => offset + (360 / n) * i)
const spot = (deg: number, r: number) => [r * Math.sin((deg * Math.PI) / 180), -r * Math.cos((deg * Math.PI) / 180)]

export function HennaHunt({ onDone }: GameProps) {
  const { t } = useLang()
  const [slot, setSlot] = useState(7)
  const [found, setFound] = useState(false)
  const [hint, setHint] = useState('')
  const [misses, setMisses] = useState(0)
  useEffect(() => { setSlot(1 + Math.floor(Math.random() * 11)) }, [])
  const [sx, sy] = spot(15 + 30 * slot, 62)

  const tap = (e: MouseEvent<HTMLButtonElement>) => {
    if (found) return
    const box = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - box.left) / box.width) * 200 - 100
    const y = ((e.clientY - box.top) / box.height) * 200 - 100
    const away = Math.hypot(x - sx, y - sy)
    // e.detail is 0 when pressed from a keyboard: reveal it for them.
    if (e.detail === 0 || away < 14) { buzz('win'); setFound(true); setHint(t.pkFound); onDone(); return }
    buzz(away < 34 ? 'near' : away < 66 ? 'warm' : 'tap')
    setMisses((m) => m + 1)
    setHint(away < 34 ? t.pkClose : away < 66 ? t.pkWarm : t.pkCold)
  }

  return (
    <div className="flex flex-col items-center">
      <button type="button" onClick={tap} aria-label={t.pkTapPattern}
        className="relative w-[min(100%,300px,40svh)] aspect-square rounded-full bg-[#fbe9d5] shadow-2xl ring-4 ring-white/70 touch-manipulation">
        <svg viewBox="-100 -100 200 200" className="w-full h-full" aria-hidden="true">
          <g fill="none" stroke={HENNA} strokeWidth="1.4" strokeLinecap="round">
            <circle r="4" fill={HENNA} />
            <circle r="9" />
            {around(8).map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                <path d="M0-11C8-18 8-29 0-36C-8-29-8-18 0-11Z" />
                <circle cy="-23" r="2.4" fill={HENNA} />
              </g>
            ))}
            {around(24).map((a) => <circle key={a} cy="-40.5" r="1.5" fill={HENNA} transform={`rotate(${a + 7.5})`} />)}
            <circle r="45" />
            <circle r="48" strokeWidth=".6" />
            {around(12).map((a) => (
              <g key={a} transform={`rotate(${a})`}>
                <path d="M0-51C10-53 12-67 3-72C-3-74-8-70-5-65C-11-62-9-52 0-51Z" />
                <path d="M0-56C5-58 6-65 1-66" />
                <circle cy="-60" cx="-2" r="1.3" fill={HENNA} />
              </g>
            ))}
            {around(12, 15).map((a, i) => {
              const [x, y] = spot(a, 62)
              return i === slot ? null : (
                <g key={a} transform={`translate(${x} ${y}) rotate(${a})`} strokeWidth="1.1">
                  <path d="M2.6-2.2C-1-5-4.6-1.4-2.6 2C-1 4.4 2.6 3.6 2.8 1.2" />
                </g>
              )
            })}
            <circle r="73" strokeWidth=".6" />
            {around(24).map((a) => <path key={a} transform={`rotate(${a})`} d="M-9.8-76Q0-90 9.8-76" />)}
            {around(24, 7.5).map((a) => <circle key={a} cy="-91" r="1.7" fill={HENNA} transform={`rotate(${a})`} />)}
            {around(24).map((a) => <circle key={a} cy="-78" r="1.2" fill={HENNA} transform={`rotate(${a})`} />)}
          </g>
          <text x={sx} y={sy} textAnchor="middle" dominantBaseline="central" fill={found ? '#e0106f' : HENNA}
            fontFamily="Georgia, serif" fontStyle="italic" fontWeight="700" fontSize={found ? 17 : 10}>S</text>
          {(found || misses >= 4) && (
            <motion.circle cx={sx} cy={sy} r="11" fill="none" stroke="#e0106f" strokeWidth="2"
              initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: found ? 1 : 0.55 }} style={{ originX: '50%', originY: '50%' }} />
          )}
        </svg>
        {found && <Party theme="bloom" rain={0} cannons />}
      </button>
      <p className={status} aria-live="polite">{hint || t.pkTapPattern}</p>
    </div>
  )
}

/* ── Sangeet: light up the dance floor ──────────────────────────────────── */
const TILES = ['#ff2e93', '#ffd84d', '#2ed3a1', '#7c4dff', '#ff8a1f', '#35b8ff']

export function DanceFloor({ onDone }: GameProps) {
  const { t } = useLang()
  const { playing, play, pause, seek } = useMusic()
  const [lit, setLit] = useState<boolean[]>(() => Array(16).fill(false))
  const [dancing, setDancing] = useState(false)
  const live = dancing && playing
  const count = lit.filter(Boolean).length
  const warm = count >= 8
  // Leaving the game stops the music it started.
  const stop = useRef<() => void>(() => {})
  useEffect(() => () => stop.current(), [])

  const toggle = (i: number) => {
    const next = lit.map((v, j) => (j === i ? !v : v))
    setLit(next)
    buzz(next[i] && next.filter(Boolean).length === 8 ? 'win' : 'tap')
    if (next.filter(Boolean).length >= 8) onDone()
  }
  const drop = () => {
    if (live) { buzz('tap'); pause(); setDancing(false); stop.current = () => {}; return }
    // Eight beats in the hand as the music drops.
    buzz(Array.from({ length: 8 }, () => [60, Math.round(BEAT_SECONDS * 1000) - 60]).flat())
    if (!playing) stop.current = pause
    seek(0); play(); setDancing(true); onDone()
  }

  return (
    <div className="flex flex-col items-center w-full">
      <div className="grid grid-cols-4 gap-1.5 w-[min(100%,270px,30svh)] rounded-2xl bg-black/35 p-2">
        {lit.map((on, i) => {
          const colour = TILES[(i * 5 + (i >> 2)) % TILES.length]
          const glow = on || live
          return (
            <button key={i} type="button" aria-pressed={on} aria-label={`${i + 1}`} onClick={() => toggle(i)}
              className={`aspect-square rounded-lg touch-manipulation transition-colors ${live ? 'floor-tile' : ''}`}
              style={{ background: glow ? colour : 'rgba(255,255,255,0.14)', boxShadow: glow ? `0 0 14px ${colour}` : 'none', animationDuration: `${BEAT_SECONDS * 2}s`, animationDelay: `${((i + (i >> 2)) % 2) * BEAT_SECONDS}s` }} />
          )
        })}
      </div>
      <button type="button" onClick={drop} className={`${pill} mt-3 ${live ? '' : 'play-pulse'}`}>
        {live ? <>&#10074;&#10074; {t.pkStop}</> : <>&#9654; {t.pkDrop}</>}
      </button>
      <p className={status} aria-live="polite" style={{ fontSize: '0.88rem' }}>{warm || live ? t.pkFloorDone : t.pkTiles.replace('{n}', String(count))}</p>
    </div>
  )
}

/* ── Haldi: draw your mission ───────────────────────────────────────────── */
export function HaldiCards({ onDone }: GameProps) {
  const { t } = useLang()
  const missions = [t.pkM1, t.pkM2, t.pkM3, t.pkM4, t.pkM5, t.pkM6]
  const [drawn, setDrawn] = useState<{ i: number; n: number } | null>(null)
  const draw = () => {
    buzz('flip')
    setDrawn((d) => {
      let i = Math.floor(Math.random() * missions.length)
      if (d && i === d.i) i = (i + 1) % missions.length
      return { i, n: (d?.n ?? 0) + 1 }
    })
    onDone()
  }

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative w-[min(78%,240px)] h-[clamp(210px,36svh,300px)]" style={{ perspective: 900 }}>
        <span aria-hidden="true" className="absolute inset-0 rounded-2xl bg-white/45 rotate-6" />
        <span aria-hidden="true" className="absolute inset-0 rounded-2xl bg-white/70 -rotate-3" />
        <motion.button key={drawn?.n ?? 0} type="button" onClick={draw}
          initial={drawn ? { rotateY: 180, scale: 0.9 } : false} animate={{ rotateY: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 15 }}
          className="absolute inset-0 rounded-2xl border-4 border-white shadow-2xl flex flex-col items-center justify-center px-4 text-center touch-manipulation"
          style={{ background: drawn ? '#fff8e6' : 'repeating-linear-gradient(45deg,#ffb000 0 14px,#ff9500 14px 28px)' }}>
          {drawn ? (
            <>
              <span aria-hidden="true" style={{ fontSize: '2rem' }}>&#127804;</span>
              <span className="font-sans font-bold uppercase text-[#c2410c] mt-2" style={{ fontSize: '0.72rem', letterSpacing: '0.18em' }}>{t.pkYourMission}</span>
              <span className="font-serif text-ink leading-snug mt-2" style={{ fontSize: '1.3rem' }}>{missions[drawn.i]}</span>
            </>
          ) : (
            <span className="rounded-full bg-white text-burgundy font-sans font-bold px-5 py-3 shadow-lg">&#127183; {t.pkDraw}</span>
          )}
        </motion.button>
      </div>
      <button type="button" onClick={draw} className={`${pill} mt-3 ${drawn ? '' : 'invisible'}`}>&#8635; {t.pkAgain}</button>
    </div>
  )
}

/* ── Wedding: light seven lamps under the night sky ─────────────────────── */
export function NightLamps({ onDone }: GameProps) {
  const { t } = useLang()
  const [lit, setLit] = useState<number[]>([])
  const side = useSide()
  const cheer = side === 'bride' ? t.pkLitBride : side === 'groom' ? t.pkLit : t.pkLitAll
  const full = lit.length === 7
  const light = (i: number) => {
    if (lit.includes(i)) return
    const next = [...lit, i]
    setLit(next)
    // Each lamp lands a little heavier than the last.
    buzz(next.length === 7 ? 'win' : [10 + next.length * 7])
    if (next.length === 7) onDone()
  }

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative w-full max-w-[290px] h-[clamp(210px,36svh,280px)] rounded-t-[140px] rounded-b-2xl overflow-hidden border-2 border-[#ffd76a]/60 shadow-2xl"
        style={{ background: `linear-gradient(to bottom, #07081f, #241044 ${full ? '45%' : '70%'}, ${full ? '#a8325a' : '#3b0f33'})`, transition: 'background 1s' }}>
        {Array.from({ length: 34 }, (_, i) => (
          <span key={i} aria-hidden="true" className="twinkle absolute rounded-full bg-white"
            style={{ left: `${(i * 37 + 11) % 97}%`, top: `${(i * 53 + 7) % 58}%`, width: i % 5 ? 2 : 3, height: i % 5 ? 2 : 3, animationDelay: `${(i % 9) * 0.3}s` }} />
        ))}
        <span aria-hidden="true" className="absolute left-1/2 top-6 -translate-x-1/2" style={{ fontSize: '2.6rem', filter: 'drop-shadow(0 0 14px #ffe9a8)' }}>&#127769;</span>
        {full && <Party theme="legacy" rain={8} />}
        <div className="absolute inset-x-0 bottom-2 flex flex-wrap justify-center gap-x-1 px-2">
          {Array.from({ length: 7 }, (_, i) => {
            const on = lit.includes(i)
            return (
              <button key={i} type="button" onClick={() => light(i)} aria-pressed={on} aria-label={`${i + 1} / 7`}
                className="w-[23%] h-[58px] touch-manipulation" style={{ fontSize: '2.3rem', filter: on ? 'drop-shadow(0 0 12px #ffb347) drop-shadow(0 0 4px #ffd76a)' : 'grayscale(1) brightness(0.55)', transition: 'filter .35s' }}>
                &#129684;
              </button>
            )
          })}
        </div>
      </div>
      <p className={status} aria-live="polite" style={{ fontSize: '0.9rem' }}>{full ? cheer : t.pkLamps.replace('{n}', String(lit.length))}</p>
    </div>
  )
}
