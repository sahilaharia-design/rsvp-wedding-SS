'use client'

import { motion } from 'framer-motion'
import { useMusic } from '@/contexts/Music'
import { useLang } from '@/contexts/Language'

export default function MusicToggle() {
  const { playing, toggle } = useMusic()
  const { t } = useLang()

  return (
    <button
      onClick={toggle}
      aria-label={playing ? t.musicMute : t.musicPlay}
      className="relative flex items-center justify-center rounded-full flex-shrink-0"
      style={{
        width: 44,
        height: 44,
        background: 'rgba(110,26,40,0.82)',
        backdropFilter: 'blur(6px)',
        boxShadow: '0 4px 14px rgba(0,0,0,0.25)',
      }}
    >
      <motion.div
        animate={playing ? { rotate: 360 } : { rotate: 0 }}
        transition={playing ? { duration: 14, repeat: Infinity, ease: 'linear' } : { duration: 0.3 }}
      >
        <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="11" stroke="rgba(245,237,226,0.35)" strokeWidth="0.7" />
          <circle cx="12" cy="12" r="2.3" fill="#F5EDE2" />
          {playing && (
            <>
              <path d="M12 3.2v3.4" stroke="#F5EDE2" strokeWidth="0.9" strokeLinecap="round" />
              <path d="M12 17.4v3.4" stroke="#F5EDE2" strokeWidth="0.9" strokeLinecap="round" />
              <path d="M3.2 12h3.4" stroke="#F5EDE2" strokeWidth="0.9" strokeLinecap="round" />
              <path d="M17.4 12h3.4" stroke="#F5EDE2" strokeWidth="0.9" strokeLinecap="round" />
            </>
          )}
        </svg>
      </motion.div>

      {!playing && (
        <svg className="absolute" width="44" height="44" viewBox="0 0 44 44" fill="none">
          <line x1="14" y1="14" x2="30" y2="30" stroke="#F5EDE2" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      )}
    </button>
  )
}
