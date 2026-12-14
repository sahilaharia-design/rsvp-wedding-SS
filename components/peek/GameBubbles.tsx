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

  const hairline = <span aria-hidden="true" className="h-px flex-1 bg-[#E7C583]/35" />

  return (
    <div className="max-w-[380px] mx-auto">
      <div className="flex items-center gap-3 mb-2.5">
        {hairline}
        {next ? (
          <p className="font-sans uppercase whitespace-nowrap text-[#E7C583]" style={{ fontSize: '0.64rem', letterSpacing: '0.16em' }}>
            {t.pkPlayTitle} &middot; {played.length}/{EVENTS.length}
          </p>
        ) : (
          <button type="button" onClick={() => onOpen(EVENTS.length)} className="soft-pulse rounded-full border border-[#E7C583] text-[#E7C583] font-sans px-4 py-1 whitespace-nowrap" style={{ fontSize: '0.78rem' }}>
            {t.pkPassReady} &rarr;
          </button>
        )}
        {hairline}
      </div>
      <ul className="grid grid-cols-4 gap-1">
        {EVENTS.map((e, i) => {
          const x = text(e)
          const done = played.includes(e.id)
          return (
            <motion.li key={e.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut', delay: 0.6 + i * 0.1 }}>
              <motion.button type="button" whileTap={{ scale: 0.93 }} onClick={() => onOpen(i)} aria-label={`${t.pkPlay}: ${x.title}, ${copy[e.id].event}`}
                className="w-full flex flex-col items-center touch-manipulation">
                <span className={`relative block w-14 h-14 rounded-full p-[3px] border border-[#E7C583] ${e.id === next ? 'soft-pulse' : ''}`}>
                  <span className="relative block w-full h-full rounded-full overflow-hidden">
                    <Image src={`/artwork/${x.chapter.art}`} alt="" fill sizes="56px" className="object-cover" />
                  </span>
                  <span aria-hidden="true" className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#FBEBD5] text-burgundy flex items-center justify-center" style={{ fontSize: '0.72rem' }}>
                    {done ? '✓' : <svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor"><path d="M8 5l12 7-12 7z" /></svg>}
                  </span>
                </span>
                <span className="font-serif italic leading-none mt-1.5 text-[#FBEBD5]" style={{ fontSize: '1rem' }}>{x.title}</span>
                <span className="font-sans leading-tight mt-0.5 whitespace-nowrap text-[#FBEBD5]/75" style={{ fontSize: '0.66rem' }}>{copy[e.id].event}</span>
              </motion.button>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}
