// "Add to calendar": two all-day entries. Exact timings are not released yet,
// so no start times are written.
const DAYS = [
  { start: '20270120', end: '20270121', title: 'Sakshi & Dr. Sahil: Mehndi, Engagement & Cocktail' },
  { start: '20270121', end: '20270122', title: 'Sakshi & Dr. Sahil: Haldi and The Wedding' },
]

const escapeText = (s: string) => s.replace(/([\\;,])/g, '\\$1')

export function downloadCalendar() {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const events = DAYS.flatMap((d) => [
    'BEGIN:VEVENT',
    `UID:${d.start}@sakshisahil.com`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${d.start}`,
    `DTEND;VALUE=DATE:${d.end}`,
    `SUMMARY:${escapeText(d.title)}`,
    `LOCATION:${escapeText('Pitampura, Delhi')}`,
    `DESCRIPTION:${escapeText('Timings will be shared at sakshisahil.com')}`,
    'END:VEVENT',
  ])
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//sakshisahil.com//Wedding//EN', ...events, 'END:VCALENDAR'].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'sakshi-sahil-wedding.ics'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
