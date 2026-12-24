// /calendar/bride.ics, /calendar/groom-legacy.ics, /calendar/ko-all.ics …
import { buildIcs } from '@/lib/ics'
import { EVENTS } from '@/lib/events'

export const dynamic = 'force-static'
export const dynamicParams = false

const SIDES = ['bride', 'groom', 'all'] as const

export function generateStaticParams() {
  // A "ko-" prefix is the same calendar in Korean.
  return ['', 'ko-'].flatMap((prefix) => SIDES.flatMap((side) => [
    { file: `${prefix}${side}.ics` },
    ...EVENTS.map((e) => ({ file: `${prefix}${side}-${e.id}.ics` })),
  ]))
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const ko = file.startsWith('ko-')
  const [side, only] = file.replace(/^ko-|\.ics$/g, '').split('-')
  const ics = buildIcs(side === 'bride' || side === 'groom' ? side : null, EVENTS.find((e) => e.id === only)?.id, ko)
  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="sakshi-sahil-${file}"`,
    },
  })
}
