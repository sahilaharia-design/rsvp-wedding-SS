'use client'

// Best score per bonus game, kept on the guest's own device.
import { useEffect, useState } from 'react'

export type BonusId = 'joota' | 'catch' | 'jodi'
const KEY = 'ss-best'
const CHANGED = 'ss-best-changed'

const read = (): Partial<Record<BonusId, number>> => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} }
}

export function saveBest(id: BonusId, score: number, better: 'high' | 'low') {
  if (score <= 0) return
  const all = read()
  const old = all[id]
  if (old !== undefined && (better === 'high' ? score <= old : score >= old)) return
  try { localStorage.setItem(KEY, JSON.stringify({ ...all, [id]: score })) } catch { return }
  window.dispatchEvent(new Event(CHANGED))
}

export function useBest(id: BonusId) {
  const [best, setBest] = useState<number | null>(null)
  useEffect(() => {
    const load = () => setBest(read()[id] ?? null)
    load()
    window.addEventListener(CHANGED, load)
    return () => window.removeEventListener(CHANGED, load)
  }, [id])
  return best
}
