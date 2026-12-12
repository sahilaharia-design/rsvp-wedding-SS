// "Add to calendar": timed entries in IST, with venue and directions.
import { EVENTS, VENUES, type EventId } from '@/lib/events'

const escapeText = (s: string) => s.replace(/([\;,])/g, '\\$1')
const utc = (date: string, time: string) =>
  new Date(`${date}T${time}:00+05:30`).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

export function downloadCalendar(only?: EventId) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const lines = EVENTS.filter((e) => !only || e.id === only).flatMap((e) => {
    const venue = VENUES[e.venue]
    const note = e.calendarNote ? `${e.calendarNote} ` : ''
    return [
      'BEGIN:VEVENT',
      `UID:${e.id}@sakshisahil.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${utc(e.date, e.start)}`,
      ...(e.end ? [`DTEND:${utc(e.date, e.end)}`] : []),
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
