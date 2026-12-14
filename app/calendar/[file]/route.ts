// /calendar/bride.ics, /calendar/groom-legacy.ics, /calendar/all.ics …
import { buildIcs } from '@/lib/ics'
import { EVENTS } from '@/lib/events'

export const dynamic = 'force-static'
export const dynamicParams = false

const SIDES = ['bride', 'groom', 'all'] as const

export function generateStaticParams() {
  return SIDES.flatMap((side) => [
    { file: `${side}.ics` },
    ...EVENTS.map((e) => ({ file: `${side}-${e.id}.ics` })),
  ])
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const [side, only] = file.replace(/\.ics$/, '').split('-')
  const ics = buildIcs(side === 'bride' || side === 'groom' ? side : null, EVENTS.find((e) => e.id === only)?.id)
  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="sakshi-sahil-${file}"`,
    },
  })
}
