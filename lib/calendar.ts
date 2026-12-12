// "Add to calendar". Confirmed times become timed entries; the rest are
// all-day entries so no start time is ever guessed.
import { EVENTS, VENUES, type EventId } from '@/lib/events'

const escapeText = (s: string) => s.replace(/([\;,])/g, '\\$1')
const utc = (date: string, time: string) =>
  new Date(`${date}T${time}:00+05:30`).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const day = (date: string, plus = 0) =>
  new Date(Date.parse(date) + plus * 86_400_000).toISOString().slice(0, 10).replace(/-/g, '')

export function downloadCalendar(only?: EventId) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const lines = EVENTS.filter((e) => !only || e.id === only).flatMap((e) => {
    const venue = VENUES[e.venue]
    const note = e.start ? '' : e.readyByFive ? 'Be ready by 5 pm. ' : 'Start time will be shared at sakshisahil.com. '
    return [
      'BEGIN:VEVENT',
      `UID:${e.id}@sakshisahil.com`,
      `DTSTAMP:${stamp}`,
      ...(e.start && e.end
        ? [`DTSTART:${utc(e.date, e.start)}`, `DTEND:${utc(e.date, e.end)}`]
        : [`DTSTART;VALUE=DATE:${day(e.date)}`, `DTEND;VALUE=DATE:${day(e.date, 1)}`]),
      `SUMMARY:${escapeText(`Sakshi & Dr. Sahil: ${e.calendarTitle}`)}`,
      `LOCATION:${escapeText(`${venue.name}, ${venue.address}`)}`,
      `DESCRIPTION:${escapeText(`${note}Directions: ${venue.maps}`)}`,
      'END:VEVENT',
    ]
  })
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//sakshisahil.com//Wedding//EN', ...lines, 'END:VCALENDAR'].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = only ? `sakshi-sahil-${only}.ics` : 'sakshi-sahil-wedding.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
