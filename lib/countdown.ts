// One clock for every "days to go" on the site: the countdown on the first
// screen, the 30-second story and the travel page all read from here, so the
// numbers can never disagree.

// First celebration (content/wedding-content.json weddingStart), midnight IST.
export const WEDDING_START = new Date('2027-01-20T00:00:00+05:30').getTime()

export interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

export function getTimeLeft(now: number = Date.now()): TimeLeft {
  const diff = Math.max(0, WEDDING_START - now)
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

/** Whole days left, the same number the countdown shows. */
export function daysToGo(now: number = Date.now()): number {
  return getTimeLeft(now).days
}
