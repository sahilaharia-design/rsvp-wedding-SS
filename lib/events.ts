// The four celebrations and where they happen. Venues come from the family
// invitations; only times already confirmed for guests are listed. When the
// run-of-show is final, fill `start`, `end` and `time` here.
export type EventId = 'bloom' | 'promise' | 'romance' | 'legacy'
export type VenueId = 'ramada' | 'victoria'

export const VENUES: Record<VenueId, { name: string; short: string; address: string; maps: string }> = {
  ramada: {
    name: 'Ramada by Wyndham',
    short: 'Ramada, Pitampura',
    address: 'Plot No. 10, Road No. 42, Pitampura, New Delhi 110034',
    maps: 'https://maps.app.goo.gl/1HBGgFNdMqdGytUs7',
  },
  victoria: {
    name: 'Club Victoria by Kawatra',
    short: 'Club Victoria, Pitampura',
    address: 'Adjacent to D.C.P. Office, near Keshav Mahavidyalaya, Pitampura, New Delhi 110034',
    maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('Club Victoria by Kawatra, near Keshav Mahavidyalaya, Pitampura, New Delhi 110034')}`,
  },
}

export interface WeddingEvent {
  id: EventId
  date: '2027-01-20' | '2027-01-21'
  venue: VenueId
  /** IST, 24h "HH:MM"; used for calendar entries. */
  start: string | null
  end: string | null
  /** Translation key holding the time shown to guests. */
  time: 'itMehndiTime' | null
  /** Published in the getting-ready guide for both evenings. */
  readyByFive?: boolean
  /** English title used in calendar files. */
  calendarTitle: string
}

export const EVENTS: WeddingEvent[] = [
  { id: 'bloom', date: '2027-01-20', venue: 'ramada', start: '11:00', end: '14:00', time: 'itMehndiTime', calendarTitle: 'Mehndi' },
  { id: 'promise', date: '2027-01-20', venue: 'ramada', start: null, end: null, time: null, readyByFive: true, calendarTitle: 'Engagement & Cocktail' },
  { id: 'romance', date: '2027-01-21', venue: 'ramada', start: null, end: null, time: null, calendarTitle: 'Haldi' },
  { id: 'legacy', date: '2027-01-21', venue: 'victoria', start: null, end: null, time: null, readyByFive: true, calendarTitle: 'The Wedding' },
]

export const DAY_DATES = ['2027-01-20', '2027-01-21'] as const
