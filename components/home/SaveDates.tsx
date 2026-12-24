'use client'

// Straight after the first screen: the few things a guest is asked to do.
// Calendar reminders for everyone, the Mehndi RSVP for each side, and arrival
// details for the groom's side. On "/" we first ask whose guest they are.
import { useState } from 'react'
import Link from 'next/link'
import { useLang } from '@/contexts/Language'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'
import { EVENTS } from '@/lib/events'
import { downloadCalendar, googleUrl } from '@/lib/calendar'
import { markDone, useDone, type Task } from '@/lib/done'
import { useEventText } from '@/components/home/useEventText'

const primary = 'min-h-[48px] rounded-full bg-[#c2115c] text-white font-sans font-bold px-4 shadow-md'
const secondary = 'min-h-[48px] rounded-full border-2 border-[#c2115c] text-[#c2115c] font-sans font-bold px-4 bg-white'

function Step({ n, done, title, body, children }: { n: number; done: boolean; title: string; body: string; children: React.ReactNode }) {
  return (
    <li className="rounded-3xl bg-paper-light border border-thread-border/60 shadow-[0_8px_24px_rgba(58,15,34,0.08)] p-4">
      <div className="flex gap-3">
        <span aria-hidden="true" className={`flex-shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-sans font-bold ${done ? 'bg-[#127a5e] text-white' : 'bg-[#FFD84D] text-burgundy'}`}>
          {done ? '✓' : n}
        </span>
        <div className="min-w-0">
          <h3 className="font-serif text-ink leading-tight" style={{ fontSize: '1.3rem' }}>{title}</h3>
          <p className="font-sans text-stone leading-snug mt-0.5" style={{ fontSize: '0.82rem' }}>{body}</p>
        </div>
      </div>
      <div className="mt-3">{children}</div>
    </li>
  )
}

export default function SaveDates({ audience, onOpen }: { audience: Audience | null; onOpen: (id: 'mehndi-rsvp' | 'travel-details') => void }) {
  const { t, lang } = useLang()
  const text = useEventText()
  const done = useDone()
  const [google, setGoogle] = useState(false)
  const tasks: Task[] = audience === 'groom' ? ['calendar', 'mehndi', 'travel'] : audience ? ['calendar', 'mehndi'] : ['calendar']
  const count = tasks.filter((k) => done.includes(k)).length

  return (
    <section id="save" className="bg-cream px-4 md:px-8 py-8 scroll-mt-12">
      <div className="max-w-3xl mx-auto">
        <h2 className="font-serif italic text-ink leading-tight" style={{ fontSize: 'clamp(2rem, 8vw, 2.8rem)' }}>{t.svHeading} &#128276;</h2>
        <p className="font-sans text-stone mt-1 mb-4" style={{ fontSize: '0.9rem' }}>
          {audience ? t.svProgress.replace('{n}', String(count)).replace('{total}', String(tasks.length)) : t.svSideBody}
        </p>

        {!audience && (
          <div className="rounded-3xl p-4 mb-3 text-center text-white" style={{ background: 'linear-gradient(135deg,#dc2a70,#7a0d4c)' }}>
            <h3 className="font-serif italic" style={{ fontSize: '1.5rem' }}>{t.svSideTitle}</h3>
            <div className="grid grid-cols-2 gap-2 mt-3">
              {(['bride', 'groom'] as const).map((side) => (
                <Link key={side} href={`${AUDIENCE_CONFIG[side].route}#save`} className="min-h-[56px] rounded-2xl bg-white text-burgundy flex flex-col items-center justify-center leading-tight px-2">
                  <span className="font-sans font-bold" style={{ fontSize: '0.95rem' }}>{side === 'bride' ? t.swSakshi : t.swSahil}</span>
                  <span className="font-sans text-stone" style={{ fontSize: '0.72rem' }}>{side === 'bride' ? t.svGharati : t.svBaraati}</span>
                </Link>
              ))}
            </div>
          </div>
        )}

        <ol className="space-y-3">
          <Step n={1} done={done.includes('calendar')} title={t.svRemindTitle} body={t.svRemindBody}>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => downloadCalendar(undefined, audience)} className={primary} style={{ fontSize: '0.86rem' }}>{t.svApple}</button>
              <button type="button" onClick={() => setGoogle((g) => !g)} aria-expanded={google} className={secondary} style={{ fontSize: '0.86rem' }}>{t.svGoogle}</button>
            </div>
            {google && (
              <div className="mt-2.5">
                <p className="font-sans text-stone mb-1.5" style={{ fontSize: '0.78rem' }}>{t.svGoogleHint}</p>
                <ul className="grid sm:grid-cols-2 gap-1.5">
                  {EVENTS.map((e) => (
                    <li key={e.id}>
                      <a href={googleUrl(e, audience, lang === 'ko')} target="_blank" rel="noopener noreferrer" onClick={() => markDone('calendar')}
                        className="min-h-[44px] flex items-center justify-between gap-2 rounded-xl border border-thread-border bg-white px-3 font-sans text-ink" style={{ fontSize: '0.84rem' }}>
                        <span>{text(e).name}</span><span className="text-[#c2115c] font-bold">+</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="font-sans text-stone/80 leading-snug mt-2" style={{ fontSize: '0.72rem' }}>{t.svNote}</p>
          </Step>

          {audience && (
            <Step n={2} done={done.includes('mehndi')} title={t.svRsvpTitle} body={t.svRsvpBody}>
              <button type="button" onClick={() => onOpen('mehndi-rsvp')} className={`${done.includes('mehndi') ? secondary : primary} w-full`} style={{ fontSize: '0.9rem' }}>{t.svRsvpCta}</button>
            </Step>
          )}
          {audience === 'groom' && (
            <Step n={3} done={done.includes('travel')} title={t.svTravelTitle} body={t.svTravelBody}>
              <button type="button" onClick={() => onOpen('travel-details')} className={`${done.includes('travel') ? secondary : primary} w-full`} style={{ fontSize: '0.9rem' }}>{t.svTravelCta}</button>
            </Step>
          )}
        </ol>
      </div>
    </section>
  )
}
