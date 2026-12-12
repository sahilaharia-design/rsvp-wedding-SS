'use client'

// Both venues with directions and a copyable address (for cabs).
import { useState } from 'react'
import { useLang } from '@/contexts/Language'
import type { Audience } from '@/lib/audience'
import { EVENTS, VENUES, type VenueId } from '@/lib/events'
import { useEventText } from '@/components/home/useEventText'

export default function Venues({ audience }: { audience: Audience | null }) {
  const { t } = useLang()
  const text = useEventText()
  const [copied, setCopied] = useState<VenueId | null>(null)

  const copy = async (id: VenueId) => {
    try {
      await navigator.clipboard.writeText(`${VENUES[id].name}, ${VENUES[id].address}`)
      setCopied(id)
      setTimeout(() => setCopied(null), 2000)
    } catch { /* clipboard blocked: the address is on screen to select */ }
  }

  return (
    <section id="venues" className="px-4 md:px-8 py-10 scroll-mt-12" style={{ background: 'linear-gradient(170deg,#3a0f22,#220a18)' }}>
      <div className="max-w-5xl mx-auto">
        <h2 className="font-serif italic text-paper-light leading-tight mb-5" style={{ fontSize: 'clamp(2rem, 7vw, 2.8rem)' }}>{t.vnHeading}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {(Object.keys(VENUES) as VenueId[]).map((id) => {
            const v = VENUES[id]
            return (
              <article key={id} className="rounded-3xl bg-paper-light p-5 flex flex-col">
                <p className="font-sans font-medium uppercase text-burgundy" style={{ fontSize: '0.7rem', letterSpacing: '0.14em' }}>
                  {EVENTS.filter((e) => e.venue === id).map((e) => text(e).name).join(' · ')}
                </p>
                <h3 className="font-serif text-ink leading-tight mt-1" style={{ fontSize: '1.6rem' }}>{v.name}</h3>
                <p className="font-sans text-stone leading-[1.5] mt-1.5" style={{ fontSize: '0.86rem' }}>{v.address}</p>
                {v.listedAs && (
                  <p className="font-sans text-ink bg-gold/15 rounded-xl px-3 py-2 mt-3" style={{ fontSize: '0.82rem' }}>
                    {t.vnListed.replace('{name}', v.listedAs)}{audience === 'groom' && <><br />{t.vnShuttle}</>}
                  </p>
                )}
                {id === 'ramada' && audience === 'groom' && (
                  <p className="font-sans text-ink bg-gold/15 rounded-xl px-3 py-2 mt-3" style={{ fontSize: '0.82rem' }}>{t.vnStay}<br />{t.dkCheckout}</p>
                )}
                <div className="grid grid-cols-2 gap-2 mt-auto pt-4">
                  <a href={v.maps} target="_blank" rel="noopener noreferrer"
                    className="min-h-[44px] flex items-center justify-center rounded-full bg-burgundy text-paper-light font-sans" style={{ fontSize: '0.84rem' }}>
                    {t.vnMaps} &#8599;
                  </a>
                  <button type="button" onClick={() => copy(id)} aria-live="polite"
                    className="min-h-[44px] rounded-full border border-burgundy text-burgundy font-sans px-2" style={{ fontSize: '0.84rem' }}>
                    {copied === id ? `✓ ${t.vnCopied}` : t.vnCopy}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
