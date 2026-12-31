'use client'

// Four round "tap to play" buttons on the first screen, one per chapter. The
// next unplayed one pulses so a first-time guest knows where to start.
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import { EVENTS, type EventId } from '@/lib/events'
import { useEventText } from '@/components/home/useEventText'
import { useGameCopy } from '@/components/peek/copy'
import { buzz } from '@/lib/haptic'

// Each chapter's own colour, for its ring.
const RING: Record<EventId, string> = { bloom: '#4fe39a', promise: '#c79bff', romance: '#ffc531', legacy: '#ff8a5c' }

interface Props {
  played: EventId[]
  /** Index into EVENTS, or EVENTS.length for the baraati pass. */
  onOpen: (index: number) => void
}

export default function GameBubbles({ played, onOpen }: Props) {
  const { t } = useLang()
  const text = useEventText()
  const copy = useGameCopy()
  const next = EVENTS.find((e) => !played.includes(e.id))?.id

  const nextIndex = EVENTS.findIndex((e) => !played.includes(e.id))
  const left = EVENTS.length - played.length

  return (
    <div className="max-w-[380px] mx-auto rounded-3xl border-2 border-[#FFD97A] px-2.5 pt-3 pb-3" style={{ background: 'rgba(255,243,224,0.1)' }}>
      {next ? (
        <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={() => { buzz('tap'); onOpen(nextIndex) }}
          className="soft-pulse w-full flex items-center justify-center gap-2.5 rounded-full bg-[#FFD97A] text-burgundy font-sans font-bold px-4 min-h-[48px] mb-3 touch-manipulation" style={{ fontSize: '0.92rem' }}>
          <span aria-hidden="true" className="w-7 h-7 shrink-0 rounded-full bg-burgundy flex items-center justify-center">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="#FFD97A"><path d="M8 5l12 7-12 7z" /></svg>
          </span>
          <span className="leading-tight text-left">{played.length ? t.pkPlayMore.replace('{n}', String(left)) : t.pkPlayCta}</span>
        </motion.button>
      ) : (
        <button type="button" onClick={() => { buzz('tap'); onOpen(EVENTS.length) }} className="soft-pulse w-full rounded-full bg-[#FFD97A] text-burgundy font-sans font-bold min-h-[48px] mb-3 touch-manipulation" style={{ fontSize: '0.92rem' }}>
          {t.pkPassReady} &rarr;
        </button>
      )}
      <ul className="grid grid-cols-4 gap-1">
        {EVENTS.map((e, i) => {
          const x = text(e)
          const done = played.includes(e.id)
          return (
            <li key={e.id} className="ss-rise" style={{ animationDelay: `${0.3 + i * 0.08}s` }}>
              <motion.button type="button" whileTap={{ scale: 0.93 }} onClick={() => { buzz('tap'); onOpen(i) }} aria-label={`${t.pkPlay}: ${x.title}, ${copy[e.id].event}`}
                className="w-full flex flex-col items-center touch-manipulation">
                <span className={`relative block w-[60px] h-[60px] rounded-full p-[3px] border-[3px] ${e.id === next ? 'soft-pulse' : ''}`} style={{ borderColor: RING[e.id] }}>
                  <span className="relative block w-full h-full rounded-full overflow-hidden">
                    <Image src={`/artwork/${x.chapter.art}`} alt="" fill sizes="60px" className="object-cover" />
                  </span>
                  <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#FFF3E0] text-burgundy flex items-center justify-center" style={{ fontSize: '0.72rem' }}>
                    {done ? '✓' : <svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor"><path d="M8 5l12 7-12 7z" /></svg>}
                  </span>
                </span>
                <span className="font-serif italic leading-none mt-1.5 text-[#FFF3E0]" style={{ fontSize: '1rem' }}>{x.title}</span>
                <span className="font-sans leading-tight mt-0.5 whitespace-nowrap text-[#FFF3E0]" style={{ fontSize: '0.72rem' }}>{copy[e.id].event}</span>
              </motion.button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
