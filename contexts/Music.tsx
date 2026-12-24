'use client'

import { createContext, useContext, useEffect, useRef, useState, useCallback, ReactNode } from 'react'

const MUTE_KEY = 'std-music-muted'

interface MusicContextValue {
  playing: boolean
  toggle: () => void
  /** Start or stop from a click elsewhere (the press-play story). */
  play: () => void
  pause: () => void
  /** Jump to a point in the track, so story scenes stay on the beat. */
  seek: (seconds: number) => void
  /** Where the track is now, in seconds. */
  position: () => number
}

const MusicContext = createContext<MusicContextValue | null>(null)

// The 16-bar brass-band break from the couple's own Suno song "Sakshi Ko Mila
// Kinara" (135 BPM, no vocals), looped. Story scenes are two bars each. Never
// autoplays: it only starts from a click on MusicToggle or Press play.
export const BAR_SECONDS = (4 * 60) / 134.933
export const BEAT_SECONDS = BAR_SECONDS / 4

export function MusicProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)

  const toggle = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      audio.volume = 0.8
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
    audio.volume = 0.8
    audio.play().then(() => setPlaying(true)).catch(() => {})
  }, [])

  const pause = useCallback(() => {
    audioRef.current?.pause()
    setPlaying(false)
  }, [])

  const seek = useCallback((seconds: number) => {
    if (audioRef.current) audioRef.current.currentTime = seconds
  }, [])

  const position = useCallback(() => audioRef.current?.currentTime ?? 0, [])

  // The song is over 1 MB, so it is fetched only once the page itself has
  // arrived, ready for the first tap. Guests saving data get it on that tap.
  useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
    let timer: ReturnType<typeof setTimeout>
    const warm = () => {
      timer = setTimeout(() => {
        const audio = audioRef.current
        if (!audio || !audio.paused || audio.readyState > 0) return
        audio.preload = 'auto'
        audio.load()
      }, 2500)
    }
    if (document.readyState === 'complete') warm()
    else window.addEventListener('load', warm, { once: true })
    return () => { clearTimeout(timer); window.removeEventListener('load', warm) }
  }, [])

  // A guest who switches apps should not keep hearing the band; it picks up
  // again when they come back.
  useEffect(() => {
    let resume = false
    const onVisibility = () => {
      const audio = audioRef.current
      if (!audio) return
      if (document.hidden) {
        resume = !audio.paused
        if (resume) { audio.pause(); setPlaying(false) }
      } else if (resume) {
        resume = false
        audio.play().then(() => setPlaying(true)).catch(() => {})
      }
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  return (
    <MusicContext.Provider value={{ playing, toggle, play, pause, seek, position }}>
      {children}
      <audio ref={audioRef} loop preload="none" src="/audio/baraat.m4a" />
    </MusicContext.Provider>
  )
}

export function useMusic() {
  const ctx = useContext(MusicContext)
  if (!ctx) throw new Error('useMusic must be used within MusicProvider')
  return ctx
}
