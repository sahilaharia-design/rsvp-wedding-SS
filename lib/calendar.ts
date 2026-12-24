// The "Add to calendar" buttons. Opens the guest's side of the .ics file.
import type { EventId } from '@/lib/events'
import { sideFromPath } from '@/lib/side'
import { markDone } from '@/lib/done'

export { googleUrl } from '@/lib/ics'

export function downloadCalendar(only?: EventId, side = sideFromPath(window.location.pathname)) {
  const a = document.createElement('a')
  const prefix = document.documentElement.lang === 'ko' ? 'ko-' : ''
  a.href = `/calendar/${prefix}${side ?? 'all'}${only ? `-${only}` : ''}.ics`
  document.body.appendChild(a)
  a.click()
  a.remove()
  markDone('calendar')
}
