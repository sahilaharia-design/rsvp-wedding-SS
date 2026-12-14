'use client'

// Four round "tap to play" buttons on the first screen, one per chapter. The
// next unplayed one pulses so a first-time guest knows where to start.
import Image from 'next/image'
import { motion } from 'framer-motion'
import { useLang } from '@/contexts/Language'
import { EVENTS, type EventId } from '@/lib/events'
import { useEventText } from '@/components/home/useEventText'
import { useGameCopy } from '@/components/peek/copy'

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

  return (
    <div className="max-w-[420px] mx-auto">
      {next ? (
        <p className="flex items-center justify-center gap-2 font-sans font-bold text-white mb-2" style={{ fontSize: '0.95rem' }}>
          <span aria-hidden="true" className="sticker-bob inline-block">&#128071;</span>
          {t.pkPlayTitle}
          <span className="rounded-full bg-white text-burgundy px-2 py-0.5" style={{ fontSize: '0.72rem' }}>{played.length}/{EVENTS.length}</span>
        </p>
      ) : (
        <button type="button" onClick={() => onOpen(EVENTS.length)} className="play-pulse mb-2 rounded-full bg-[#FFD84D] text-burgundy font-sans font-bold px-4 py-1.5" style={{ fontSize: '0.9rem' }}>
          &#127903; {t.pkPassReady} &rarr;
        </button>
      )}
      <ul className="grid grid-cols-4 gap-1">
        {EVENTS.map((e, i) => {
          const x = text(e)
          const done = played.includes(e.id)
          return (
            <motion.li key={e.id} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.6 + i * 0.12 }}>
              <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={() => onOpen(i)} aria-label={`${t.pkPlay}: ${x.title}, ${copy[e.id].event}`}
                className="w-full flex flex-col items-center touch-manipulation">
                <span className={`relative block w-[68px] h-[68px] rounded-full p-[3px] shadow-lg ${e.id === next ? 'play-pulse' : ''}`} style={{ background: done ? '#ffd84d' : '#fff' }}>
                  <span className="relative block w-full h-full rounded-full overflow-hidden">
                    <Image src={`/artwork/${x.chapter.art}`} alt="" fill sizes="68px" className="object-cover" />
                    <span aria-hidden="true" className="absolute inset-0 bg-black/35" />
                    <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-white" style={{ fontSize: done ? '1.6rem' : '1.2rem' }}>
                      {done ? '✓' : <svg viewBox="0 0 24 24" width="24" height="24" fill="#fff"><path d="M8 5l12 7-12 7z" /></svg>}
                    </span>
                  </span>
                </span>
                <span className="font-serif italic font-bold text-white leading-none mt-1.5" style={{ fontSize: '1.1rem', textShadow: '0 2px 6px rgba(0,0,0,0.35)' }}>{x.title}</span>
                <span className="font-sans font-semibold text-white leading-tight mt-0.5 whitespace-nowrap" style={{ fontSize: '0.68rem' }}>{copy[e.id].event}</span>
              </motion.button>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}
