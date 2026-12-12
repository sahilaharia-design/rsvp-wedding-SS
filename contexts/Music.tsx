'use client'

import { createContext, useContext, useRef, useState, useCallback, ReactNode } from 'react'

const MUTE_KEY = 'std-music-muted'

interface MusicContextValue {
  playing: boolean
  toggle: () => void
  /** Start or stop from a click elsewhere (the press-play story). */
  play: () => void
  pause: () => void
  /** Jump to a point in the track, so story scenes stay on the beat. */
  seek: (seconds: number) => void
}

const MusicContext = createContext<MusicContextValue | null>(null)

// An original 128 BPM dhol, nagada and shehnai track made for this site, arranged so each scene
// of the press-play story is two bars. Never autoplays: it only starts from a
// click on MusicToggle or Press play.
export const BAR_SECONDS = 1.875

export function MusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)

  const toggle = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      audio.volume = 0.85
      audio.play().then(() => {
        setPlaying(true)
        localStorage.setItem(MUTE_KEY, '0')
      }).catch(() => {})
    } else {
      audio.pause()
      setPlaying(false)
      localStorage.setItem(MUTE_KEY, '1')
    }
  }, [])

  const play = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = 0.85
    audio.play().then(() => setPlaying(true)).catch(() => {})
  }, [])

  const pause = useCallback(() => {
    audioRef.current?.pause()
    setPlaying(false)
  }, [])

  const seek = useCallback((seconds: number) => {
    if (audioRef.current) audioRef.current.currentTime = seconds
  }, [])

  return (
    <MusicContext.Provider value={{ playing, toggle, play, pause, seek }}>
      {children}
      <audio ref={audioRef} loop preload="auto" src="/audio/wedding-dhol.m4a" />
    </MusicContext.Provider>
  )
}

export function useMusic() {
  const ctx = useContext(MusicContext)
  if (!ctx) throw new Error('useMusic must be used within MusicProvider')
  return ctx
}
