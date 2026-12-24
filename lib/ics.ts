// Calendar entries: timed in IST with venue, directions and two
// reminders. The .ics files are served by app/calendar/[file] so an iPhone
// opens them straight into Calendar; Android guests use the Google links.
import type { Audience } from '@/lib/audience'
import { EVENTS, VENUES, type EventId, type WeddingEvent } from '@/lib/events'

const escapeText = (s: string) => s.replace(/([\;,])/g, '\\$1')
const utc = (date: string, time: string) =>
  new Date(`${date}T${time}:00+05:30`).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')

// Korean guests get Korean entries; everyone else gets English.
const KO: Record<EventId, { title: string; note?: string }> = {
  bloom: { title: '메헨디' },
  promise: { title: '약혼식 & 칵테일', note: '오후 5시까지 준비해 주세요.' },
  romance: { title: '할디' },
  legacy: { title: '결혼식', note: '바라트 오후 7시. 오후 5시까지 준비하고 집결 장소에 모여 주세요.' },
}

const title = (e: WeddingEvent, ko: boolean) => `Sakshi & Dr. Sahil: ${ko ? KO[e.id].title : e.calendarTitle}`
const place = (e: WeddingEvent) => `${VENUES[e.venue].name}, ${VENUES[e.venue].address}`

function details(e: WeddingEvent, side: Audience | null, ko: boolean) {
  // Only the groom's side gathers for the procession.
  const note = e.id === 'legacy' && side !== 'groom'
    ? ko ? '오후 7시에 바라트(신랑 행렬)가 Club Victoria로 출발합니다.' : 'The baraat sets off at 7 pm for Club Victoria.'
    : ko ? KO[e.id].note : e.calendarNote
  return `${note ? `${note} ` : ''}${ko ? '길찾기' : 'Directions'}: ${VENUES[e.venue].maps}`
}

export function buildIcs(side: Audience | null, only?: EventId, ko = false) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const lines = EVENTS.filter((e) => !only || e.id === only).flatMap((e) => [
    'BEGIN:VEVENT',
    `UID:${e.id}@sakshisahil.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${utc(e.date, e.start)}`,
    ...(e.end ? [`DTEND:${utc(e.date, e.end)}`] : []),
    `SUMMARY:${escapeText(title(e, ko))}`,
    `LOCATION:${escapeText(place(e))}`,
    `DESCRIPTION:${escapeText(details(e, side, ko))}`,
    ...['-P1D', '-PT3H'].flatMap((trigger) => [
      'BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER:${trigger}`, `DESCRIPTION:${escapeText(title(e, ko))}`, 'END:VALARM',
    ]),
    'END:VEVENT',
  ])
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//sakshisahil.com//Wedding//EN', ...lines, 'END:VCALENDAR'].join('\r\n')
}

/** Google Calendar takes one event per link. */
export function googleUrl(e: WeddingEvent, side: Audience | null, ko = false) {
  // Where no finish is published, hold one hour so the entry still shows.
  const end = e.end ?? `${Number(e.start.slice(0, 2)) + 1}${e.start.slice(2)}`
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: title(e, ko),
    dates: `${utc(e.date, e.start)}/${utc(e.date, end)}`,
    location: place(e),
    details: details(e, side, ko),
  })
  return `https://calendar.google.com/calendar/render?${q}`
}
