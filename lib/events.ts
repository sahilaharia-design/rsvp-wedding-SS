// The four celebrations: when and where. Times were confirmed by the couple on
// 12 December 2026; change them here (and the `it*Time` strings) together.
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
  start: string
  /** Omitted where the celebration has no fixed finish. */
  end?: string
  /** Translation key holding the time shown to guests. */
  time: 'itMehndiTime' | 'itPromiseTime' | 'itHaldiTime' | 'itBaraatTime'
  /** Published in the getting-ready guide for both evenings. */
  readyByFive?: boolean
  /** Translation key for how the celebration unfolds. */
  flow?: 'scBaraat'
  /** English title and note used in calendar files. */
  calendarTitle: string
  calendarNote?: string
}

export const EVENTS: WeddingEvent[] = [
  { id: 'bloom', date: '2027-01-20', venue: 'ramada', start: '11:00', end: '14:00', time: 'itMehndiTime', calendarTitle: 'Mehndi' },
  { id: 'promise', date: '2027-01-20', venue: 'ramada', start: '17:30', end: '23:30', time: 'itPromiseTime', readyByFive: true, calendarTitle: 'Engagement & Cocktail', calendarNote: 'Be ready by 5 pm.' },
  { id: 'romance', date: '2027-01-21', venue: 'ramada', start: '10:30', end: '14:30', time: 'itHaldiTime', calendarTitle: 'Haldi' },
  { id: 'legacy', date: '2027-01-21', venue: 'victoria', start: '18:37', time: 'itBaraatTime', readyByFive: true, flow: 'scBaraat', calendarTitle: 'The Wedding', calendarNote: 'Baraat 6:37 pm. Be ready by 5 pm; gather at the assembly point.' },
]

export const DAY_DATES = ['2027-01-20', '2027-01-21'] as const
