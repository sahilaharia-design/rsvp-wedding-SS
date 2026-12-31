'use client'

// Three bonus games, tap-only and sized for a phone: find the shoe
// (joota chupai), catch the marigolds, and match the pairs.
import { useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from '@/contexts/Language'
import Party from '@/components/fx/Party'
import { saveBest, useBest, type BonusId } from '@/lib/best'
import { buzz } from '@/lib/haptic'

const pill = 'min-h-[48px] rounded-full bg-white text-burgundy font-sans font-bold px-7 shadow-xl touch-manipulation'
const status = 'font-sans font-semibold text-white min-h-[26px] mt-3'

/* ── Joota chupai: follow the shoe under three covers ───────────────────── */
type Phase = 'ready' | 'show' | 'mix' | 'pick' | 'found' | 'miss'

export function JootaChupai() {
  const { t } = useLang()
  const [phase, setPhase] = useState<Phase>('ready')
  const [slots, setSlots] = useState([0, 1, 2]) // slots[cover] = position
  const [shoe, setShoe] = useState(1)
  const [picked, setPicked] = useState<number | null>(null)
  const [streak, setStreak] = useState(0)
  const best = useBest('joota')
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clear, [])

  const start = () => {
    buzz('tap')
    clear()
    setPicked(null)
    setShoe(Math.floor(Math.random() * 3))
    setPhase('show')
    const swaps = 5 + Math.min(streak, 5)
    const speed = Math.max(230, 400 - streak * 35)
    timers.current.push(setTimeout(() => setPhase('mix'), 900))
    for (let i = 0; i < swaps; i++) {
      timers.current.push(setTimeout(() => {
        const a = Math.floor(Math.random() * 3)
        const b = (a + 1 + Math.floor(Math.random() * 2)) % 3
        buzz('tap')
        setSlots((s) => { const n = [...s]; [n[a], n[b]] = [n[b], n[a]]; return n })
      }, 1200 + i * speed))
    }
    timers.current.push(setTimeout(() => setPhase('pick'), 1200 + swaps * speed + 120))
  }

  const pick = (cover: number) => {
    if (phase !== 'pick') return
    setPicked(cover)
    buzz(cover === shoe ? 'win' : 'miss')
    if (cover === shoe) {
      const next = streak + 1
      setStreak(next)
      saveBest('joota', next, 'high')
      setPhase('found')
    } else {
      setStreak(0)
      setPhase('miss')
    }
  }

  const over = phase === 'found' || phase === 'miss'
  const lifted = (cover: number) => (phase === 'show' && cover === shoe) || (over && (cover === shoe || cover === picked))
  const message = phase === 'ready' ? t.gzJootaGoal : phase === 'pick' ? t.gzPick : phase === 'found' ? t.gzFound : phase === 'miss' ? t.gzMiss : t.gzWatch

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative w-full max-w-[320px] h-[190px]">
        {[0, 1, 2].map((cover) => (
          <button key={cover} type="button" onClick={() => pick(cover)} disabled={phase !== 'pick'} aria-label={`${slots[cover] + 1} / 3`}
            className="absolute bottom-0 w-1/3 h-full touch-manipulation transition-[left] duration-200 ease-in-out" style={{ left: `${slots[cover] * 33.333}%` }}>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-2 leading-none" style={{ fontSize: '2.8rem', opacity: cover === shoe && lifted(cover) ? 1 : 0 }}>&#129407;</span>
            <span aria-hidden="true" className="absolute inset-x-2 bottom-3 h-[96px] rounded-t-full rounded-b-lg border-4 border-[#FFD97A] shadow-2xl transition-transform duration-300"
              style={{ background: 'linear-gradient(160deg,#e0106f,#8e0c4e)', transform: lifted(cover) ? 'translateY(-72px)' : 'none' }}>
              <span className="block mt-4 text-[#FFD97A]" style={{ fontSize: '1.5rem' }}>&#10048;</span>
            </span>
          </button>
        ))}
        {phase === 'found' && <Party theme="romance" rain={0} cannons />}
      </div>
      <p className={status} aria-live="polite" style={{ fontSize: '0.95rem' }}>{message}</p>
      <p className="font-sans text-white/85 mt-1" style={{ fontSize: '0.8rem' }}>
        {t.gzStreak.replace('{n}', String(streak))}{best !== null && ` · ${t.gzBest.replace('{n}', String(best))}`}
      </p>
      <button type="button" onClick={start} className={`${pill} mt-3 ${phase === 'ready' || over ? '' : 'invisible'}`}>
        {phase === 'ready' ? <>&#9654; {t.gzStart}</> : <>&#8635; {t.gzAgain}</>}
      </button>
    </div>
  )
}

/* ── Catch the marigolds: 20 seconds, laddoos count triple ──────────────── */
const ROUND = 20
interface Drop { id: number; x: number; seconds: number; laddoo: boolean }

export function MarigoldCatch() {
  const { t } = useLang()
  const [left, setLeft] = useState(0)
  const [played, setPlayed] = useState(false)
  const [score, setScore] = useState(0)
  const [drops, setDrops] = useState<Drop[]>([])
  const nextId = useRef(0)
  const best = useBest('catch')
  const running = left > 0

  useEffect(() => {
    if (!running) return
    const clock = setInterval(() => setLeft((n) => Math.max(0, n - 1)), 1000)
    const spawn = setInterval(() => {
      const id = nextId.current++
      setDrops((d) => [...d, { id, x: 4 + Math.random() * 76, seconds: 2.2 + Math.random() * 1.2, laddoo: Math.random() < 0.14 }])
    }, 480)
    return () => { clearInterval(clock); clearInterval(spawn) }
  }, [running])

  useEffect(() => {
    if (running || !played) return
    setDrops([])
    saveBest('catch', score, 'high')
    if (score > 0) buzz('win')
  }, [running, played, score])

  const remove = useCallback((id: number) => setDrops((d) => d.filter((x) => x.id !== id)), [])
  const start = () => { buzz('tap'); setScore(0); setDrops([]); setLeft(ROUND); setPlayed(true) }

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative w-full max-w-[320px] h-[clamp(230px,44svh,360px)] rounded-3xl overflow-hidden border-2 border-[#FFD97A] bg-black/25 select-none">
        <div className="absolute inset-x-0 top-0 z-10 flex justify-between px-4 py-2 font-sans font-bold text-white" style={{ fontSize: '0.9rem' }}>
          <span aria-live="polite">{t.gzScore.replace('{n}', String(score))}</span>
          <span>{t.gzTime.replace('{n}', String(running ? left : played ? 0 : ROUND))}</span>
        </div>
        {drops.map((d) => (
          <button key={d.id} type="button" tabIndex={-1} aria-label={d.laddoo ? '+3' : '+1'}
            onPointerDown={() => { buzz(d.laddoo ? 'good' : 'tap'); setScore((s) => s + (d.laddoo ? 3 : 1)); remove(d.id) }} onAnimationEnd={() => remove(d.id)}
            className="gz-fall absolute w-14 h-14 flex items-center justify-center touch-none leading-none"
            style={{ left: `${d.x}%`, animationDuration: `${d.seconds}s`, fontSize: d.laddoo ? '2.4rem' : '2.6rem' }}>
            {d.laddoo ? <span className="w-10 h-10 rounded-full shadow-lg" style={{ background: 'radial-gradient(circle at 35% 30%,#ffd86b,#e8890c)' }} /> : '\u{1F3F5}️'}
          </button>
        ))}
        {!running && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-4">
            {played && <p className="font-serif italic text-white" style={{ fontSize: '2rem' }}>{t.gzScore.replace('{n}', String(score))}</p>}
            {best !== null && <p className="font-sans text-white/85" style={{ fontSize: '0.85rem' }}>{t.gzBest.replace('{n}', String(best))}</p>}
            <button type="button" onClick={start} className={pill}>{played ? <>&#8635; {t.gzAgain}</> : <>&#9654; {t.gzStart}</>}</button>
          </div>
        )}
      </div>
      <p className={status} style={{ fontSize: '0.88rem' }}>{t.gzCatchGoal}</p>
    </div>
  )
}

/* ── Jodi match: find the six pairs ─────────────────────────────────────── */
const FACES = ['\u{1F33F}', '\u{1F942}', '\u{1F483}', '\u{1F33C}', '\u{1F941}', '\u{1F48D}']
const deal = () => {
  const cards = [...FACES, ...FACES]
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

export function JodiMatch() {
  const { t } = useLang()
  const [cards, setCards] = useState<string[]>([])
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<string[]>([])
  const [moves, setMoves] = useState(0)
  const best = useBest('jodi')
  const flipBack = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => { setCards(deal()); return () => clearTimeout(flipBack.current) }, [])
  const won = matched.length === FACES.length

  const tap = (i: number) => {
    if (open.includes(i) || matched.includes(cards[i])) return
    // A third tap turns the unmatched pair back without waiting.
    if (open.length === 2) { buzz('tap'); clearTimeout(flipBack.current); setOpen([i]); return }
    const next = [...open, i]
    setOpen(next)
    if (next.length < 2) { buzz('tap'); return }
    const tries = moves + 1
    setMoves(tries)
    if (cards[next[0]] === cards[next[1]]) {
      const found = [...matched, cards[i]]
      setMatched(found)
      setOpen([])
      buzz(found.length === FACES.length ? 'win' : 'good')
      if (found.length === FACES.length) saveBest('jodi', tries, 'low')
    } else {
      buzz('miss')
      flipBack.current = setTimeout(() => setOpen([]), 800)
    }
  }
  const again = () => { buzz('tap'); clearTimeout(flipBack.current); setCards(deal()); setOpen([]); setMatched([]); setMoves(0) }

  return (
    <div className="flex flex-col items-center w-full">
      <div className="relative grid grid-cols-4 gap-2 w-full max-w-[320px]">
        {cards.map((face, i) => {
          const up = open.includes(i) || matched.includes(face)
          return (
            <button key={i} type="button" onClick={() => tap(i)} aria-label={up ? face : `${i + 1}`}
              className="aspect-square rounded-2xl border-2 border-[#FFD97A] flex items-center justify-center shadow-lg touch-manipulation transition-transform active:scale-95"
              style={{ fontSize: '2.2rem', background: up ? '#fff8e6' : 'linear-gradient(160deg,#e0106f,#8e0c4e)', opacity: matched.includes(face) ? 0.7 : 1 }}>
              {up ? face : <span aria-hidden="true" className="text-[#FFD97A]" style={{ fontSize: '1.4rem' }}>&#10048;</span>}
            </button>
          )
        })}
        {won && <Party theme="bloom" rain={0} cannons />}
      </div>
      <p className={status} aria-live="polite" style={{ fontSize: '0.92rem' }}>
        {won ? t.gzMatched.replace('{n}', String(moves)) : moves ? t.gzMoves.replace('{n}', String(moves)) : t.gzJodiGoal}
      </p>
      {best !== null && <p className="font-sans text-white/85" style={{ fontSize: '0.8rem' }}>{t.gzBest.replace('{n}', String(best))}</p>}
      <button type="button" onClick={again} className={`${pill} mt-2 ${won ? '' : 'invisible'}`}>&#8635; {t.gzAgain}</button>
    </div>
  )
}

export const BONUS: { id: BonusId; icon: string; Game: () => React.JSX.Element }[] = [
  { id: 'joota', icon: '\u{1F97F}', Game: JootaChupai },
  { id: 'catch', icon: '\u{1F3F5}️', Game: MarigoldCatch },
  { id: 'jodi', icon: '\u{1F48D}', Game: JodiMatch },
]

export function useBonusText() {
  const { t } = useLang()
  return { joota: t.gzJoota, catch: t.gzCatch, jodi: t.gzJodi } satisfies Record<BonusId, string>
}
