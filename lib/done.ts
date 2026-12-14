// What this guest has already done, remembered on their own device.
import { useEffect, useState } from 'react'

export type Task = 'calendar' | 'mehndi' | 'travel'
const KEY = 'ss-done'

const read = (): Task[] => {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] }
}

export function markDone(task: Task) {
  try { localStorage.setItem(KEY, JSON.stringify([...new Set([...read(), task])])) } catch { /* storage blocked */ }
  window.dispatchEvent(new CustomEvent('ss-done', { detail: task }))
}

export function useDone() {
  const [done, setDone] = useState<Task[]>([])
  useEffect(() => {
    setDone(read())
    const onDone = (e: Event) => setDone((d) => [...new Set([...d, (e as CustomEvent<Task>).detail])])
    window.addEventListener('ss-done', onDone)
    return () => window.removeEventListener('ss-done', onDone)
  }, [])
  return done
}
