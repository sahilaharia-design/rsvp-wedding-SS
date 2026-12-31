'use client'

// The games, full screen, one at a time: what to do, the game, then one big
// button to the next. After the last one comes the shareable baraati pass.
import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { useLang, themesStrings } from '@/contexts/Language'
import { EVENTS, type EventId } from '@/lib/events'
import { LOOK } from '@/lib/looks'
import { downloadCalendar } from '@/lib/calendar'
import { useEventText } from '@/components/home/useEventText'
import Party from '@/components/fx/Party'
import { useGameCopy } from '@/components/peek/copy'
import { useSide } from '@/lib/side'
import { buzz, spark } from '@/lib/haptic'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'
import { DanceFloor, HaldiCards, HennaHunt, NightLamps } from '@/components/peek/games'

const GAMES = { bloom: HennaHunt, promise: DanceFloor, romance: HaldiCards, legacy: NightLamps }
const PASS = EVENTS.length
const PASS_BG = 'linear-gradient(160deg,#2a0620,#6b0f3f 55%,#14072e)'

interface Props {
  start: number
  played: EventId[]
  onDone: (id: EventId) => void
  onClose: () => void
  onWatch: () => void
  onBonus: () => void
}

export default function GameShow({ start, played, onDone, onClose, onWatch, onBonus }: Props) {
  const { t, lang } = useLang()
  const text = useEventText()
  const copy = useGameCopy()
  const tt = themesStrings[lang]
  const [index, setIndex] = useState(start)
  const [copied, setCopied] = useState(false)
  const closeRef = useRef<HTMLButtonElement>(null)
  const side = useSide()
  const [picked, setPicked] = useState<Audience | null>(null)
  const passSide = side ?? picked
  const passName = passSide === 'bride' ? t.pkPassBride : passSide === 'groom' ? t.pkPassTitle : t.pkPassAll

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

  const atPass = index === PASS
  useEffect(() => { if (atPass) buzz('win') }, [atPass])

  const event = EVENTS[index]
  const x = event ? text(event) : null
  const Game = event ? GAMES[event.id] : null
  const done = !!event && played.includes(event.id)
  // The next game still to play, looking forward from this one.
  const ahead = [1, 2, 3].map((n) => (index + n) % EVENTS.length).find((i) => !played.includes(EVENTS[i].id))
  const nextIndex = ahead ?? PASS

  const share = async () => {
    const message = passSide === 'bride' ? t.pkShareBride : passSide === 'groom' ? t.pkShareGroom : t.pkShareText
    const data = { title: '#SakshiKoMilaKinara', text: message, url: window.location.origin + (passSide ? AUDIENCE_CONFIG[passSide].route : '/') }
    if (navigator.share) {
      try { await navigator.share(data) } catch { /* the guest closed the share sheet */ }
      return
    }
    // In-app browsers often have neither sharing nor the clipboard.
    try { await navigator.clipboard.writeText(`${data.text} ${data.url}`); setCopied(true) }
    catch { window.location.href = `https://wa.me/?text=${encodeURIComponent(`${data.text} ${data.url}`)}` }
  }

  return (
    <div role="dialog" aria-modal="true" aria-label={x ? `${x.title}, ${copy[event.id].event}` : passName} onPointerDownCapture={spark} className="fixed inset-0 z-[100] flex justify-center bg-[#14070f] text-white text-center">
      <div className="relative w-full max-w-[440px] h-full flex flex-col" style={{ overflow: 'clip', background: event ? LOOK[event.id].background : PASS_BG }}>
        <div aria-hidden="true" className="sunburst" />
        <Party key={index} theme={event?.id ?? 'party'} rain={event ? 4 : 9} cannons={!event} />

        <div className="relative flex items-center gap-3 px-4 pt-3">
          <div className="flex-1 flex gap-1.5" aria-hidden="true">
            {EVENTS.map((e, i) => (
              <span key={e.id} className="h-1.5 flex-1 rounded-full" style={{ background: played.includes(e.id) ? '#ffd84d' : i === index ? '#fff' : 'rgba(255,255,255,0.35)' }} />
            ))}
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t.plClose} className="h-10 w-10 flex-shrink-0 rounded-full bg-black/35 text-white" style={{ fontSize: '1.3rem' }}>&times;</button>
        </div>

        {event && x && Game ? (
          <>
            <div key={event.id} className="relative flex-1 min-h-0 overflow-y-auto overscroll-contain flex flex-col items-center px-4">
              <div className="my-auto w-full flex flex-col items-center py-2">
                <p className="font-sans font-semibold uppercase" style={{ fontSize: '0.7rem', letterSpacing: '0.2em' }}>{t.pkGameOf.replace('{n}', String(index + 1))}</p>
                <h2 className="font-serif italic leading-none mt-1" style={{ fontSize: '2.7rem', textShadow: '0 3px 0 rgba(0,0,0,0.25)' }}>{x.title}</h2>
                <p className="font-sans font-semibold leading-snug mt-1" style={{ fontSize: '0.86rem' }}>
                  {copy[event.id].event} &middot; {tt.dow[event.date]}<br />{x.time}
                </p>
                <p className="rounded-2xl bg-white text-burgundy font-sans font-bold leading-snug px-4 py-2.5 mt-3 shadow-lg text-balance" style={{ fontSize: '1rem' }}>{copy[event.id].goal}</p>
                <div className="w-full flex justify-center mt-3">
                  <Game onDone={() => onDone(event.id)} />
                </div>
              </div>
            </div>
            <div className="relative px-4 pt-2 pb-4">
              {done ? (
                <motion.button key="go" initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} type="button" onClick={() => { buzz('tap'); setIndex(nextIndex) }}
                  className="play-pulse w-full min-h-[52px] rounded-full bg-white text-burgundy font-sans font-bold px-4" style={{ fontSize: '1rem' }}>
                  {nextIndex === PASS ? `🎟 ${t.pkGetPass.replace('{pass}', passName)}` : `${t.pkNext}: ${text(EVENTS[nextIndex]).title} · ${copy[EVENTS[nextIndex].id].event} →`}
                </motion.button>
              ) : (
                <button type="button" onClick={() => { buzz('tap'); setIndex(index === PASS - 1 ? PASS : index + 1) }} className="w-full min-h-[52px] font-sans font-medium text-white underline underline-offset-4" style={{ fontSize: '0.9rem' }}>
                  {t.pkSkip} &rarr;
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="relative flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain flex flex-col px-5 py-3">
            <motion.div initial={{ scale: 0.7, rotate: -5 }} animate={{ scale: 1, rotate: -1.5 }} transition={{ type: 'spring', stiffness: 180, damping: 12 }}
              className="my-auto shrink-0 rounded-3xl px-5 py-5 text-burgundy shadow-2xl" style={{ background: 'linear-gradient(135deg,#fff1b8,#ffd84d 55%,#ffb000)' }}>
              <p className="font-sans font-bold uppercase" style={{ fontSize: '0.72rem', letterSpacing: '0.24em' }}>&#127903; {passName}</p>
              <p className="font-display leading-none mt-2" style={{ fontSize: 'min(2.1rem, 8.8vw)' }}>#SakshiKoMilaKinara</p>
              <p className="font-sans mt-2" style={{ fontSize: '0.92rem' }}>{played.length === PASS ? t.pkPassBody : t.pkPassSoon}</p>
              <p className="font-sans font-semibold border-y border-dashed border-burgundy/50 py-2 mt-3" style={{ fontSize: '0.84rem' }}>{t.passDates} &middot; {t.cityFull}</p>
              {!side && (
                <div className="mt-3">
                  <p className="font-sans font-bold" style={{ fontSize: '0.82rem' }}>{t.svSideTitle}</p>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    {(['bride', 'groom'] as const).map((s) => (
                      <button key={s} type="button" aria-pressed={picked === s} onClick={() => { buzz('tap'); setPicked(s) }}
                        className={`min-h-[44px] rounded-full border-2 border-burgundy font-sans font-bold px-2 ${picked === s ? 'bg-burgundy text-white' : ''}`} style={{ fontSize: '0.8rem' }}>
                        {s === 'bride' ? t.swSakshi : t.swSahil}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <button type="button" onClick={onWatch} className="w-full min-h-[50px] rounded-full bg-burgundy text-white font-sans font-bold mt-4" style={{ fontSize: '0.95rem' }}>&#9654; {t.pkWatch}</button>
              <div className="grid grid-cols-2 gap-2 mt-2">
                <button type="button" onClick={share} className="min-h-[46px] rounded-full bg-white font-sans font-bold px-2" style={{ fontSize: '0.8rem' }}>{copied ? t.pkCopied : t.pkShare}</button>
                <button type="button" onClick={() => downloadCalendar(undefined, passSide)} className="min-h-[46px] rounded-full bg-white font-sans font-bold px-2" style={{ fontSize: '0.8rem' }}>{t.scAddCal}</button>
              </div>
              <button type="button" onClick={onBonus} className="w-full min-h-[44px] mt-1 font-sans font-bold underline underline-offset-4" style={{ fontSize: '0.84rem' }}>{t.gzBonusCta} &rarr;</button>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}
