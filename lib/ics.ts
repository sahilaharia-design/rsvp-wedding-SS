// Calendar entries: timed in IST with venue, directions and two
// reminders. The .ics files are served by app/calendar/[file] so an iPhone
// opens them straight into Calendar; Android guests use the Google links.
import type { Audience } from '@/lib/audience'
import { EVENTS, VENUES, type EventId, type WeddingEvent } from '@/lib/events'

const escapeText = (s: string) => s.replace(/([\;,])/g, '\\$1')
const utc = (date: string, time: string) =>
  new Date(`${date}T${time}:00+05:30`).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

const title = (e: WeddingEvent) => `Sakshi & Dr. Sahil: ${e.calendarTitle}`
const place = (e: WeddingEvent) => `${VENUES[e.venue].name}, ${VENUES[e.venue].address}`

function details(e: WeddingEvent, side: Audience | null) {
  // Only the groom's side gathers for the procession.
  const note = e.id === 'legacy'
    ? side === 'groom' ? e.calendarNote : 'The baraat sets off at 7 pm for Club Victoria.'
    : e.calendarNote
  return `${note ? `${note} ` : ''}Directions: ${VENUES[e.venue].maps}`
}

export function buildIcs(side: Audience | null, only?: EventId) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const lines = EVENTS.filter((e) => !only || e.id === only).flatMap((e) => [
    'BEGIN:VEVENT',
    `UID:${e.id}@sakshisahil.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${utc(e.date, e.start)}`,
    ...(e.end ? [`DTEND:${utc(e.date, e.end)}`] : []),
    `SUMMARY:${escapeText(title(e))}`,
    `LOCATION:${escapeText(place(e))}`,
    `DESCRIPTION:${escapeText(details(e, side))}`,
    ...['-P1D', '-PT3H'].flatMap((trigger) => [
      'BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER:${trigger}`, `DESCRIPTION:${escapeText(title(e))}`, 'END:VALARM',
    ]),
    'END:VEVENT',
  ])
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//sakshisahil.com//Wedding//EN', ...lines, 'END:VCALENDAR'].join('\r\n')
}

/** Google Calendar takes one event per link. */
export function googleUrl(e: WeddingEvent, side: Audience | null) {
  // Where no finish is published, hold one hour so the entry still shows.
  const end = e.end ?? `${Number(e.start.slice(0, 2)) + 1}${e.start.slice(2)}`
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: title(e),
    dates: `${utc(e.date, e.start)}/${utc(e.date, end)}`,
    location: place(e),
    details: details(e, side),
  })
  return `https://calendar.google.com/calendar/render?${q}`
}
