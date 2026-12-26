'use client'

// Everything a guest might need to do, in one tight list.
import Link from 'next/link'
import { useLang } from '@/contexts/Language'
import { AUDIENCE_CONFIG, type Audience } from '@/lib/audience'
import { downloadCalendar } from '@/lib/calendar'

const ICONS = {
  dress: <path d="M9 3l3 3 3-3 3 3-2 4 3 11H5l3-11-2-4z" />,
  mehndi: <path d="M12 21c-4 0-6-3-6-7V8a1.5 1.5 0 013 0v4V5a1.5 1.5 0 013 0v6V4.5a1.5 1.5 0 013 0V11V7a1.5 1.5 0 013 0v8c0 4-2 6-6 6z" />,
  travel: <path d="M5 11h14M7 4h10a2 2 0 012 2v9a3 3 0 01-3 3H8a3 3 0 01-3-3V6a2 2 0 012-2zM9 21l1-3M15 21l-1-3" />,
  calendar: <path d="M4 7a2 2 0 012-2h12a2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2zM4 10h16M8 3v4M16 3v4" />,
  makeup: <path d="M9 21h6v-7H9zM10 14v-4h4v4M10 10V6l4-3v7" />,
  faq: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 015 0c0 1.7-2.5 2-2.5 3.5M12 16.5v.5" /></>,
  pdf: <path d="M7 3h7l5 5v13H7zM14 3v5h5M12 11v6M9.5 14.5L12 17l2.5-2.5" />,
}

const rowCls = 'w-full h-full flex items-center gap-3 rounded-2xl bg-paper-light border border-thread-border/60 px-3.5 py-3 text-left hover:border-burgundy transition-colors'

function Inner({ icon, title, body }: { icon: keyof typeof ICONS; title: string; body: string }) {
  return (
    <>
      <span className="w-10 h-10 flex-shrink-0 rounded-full bg-burgundy/8 text-burgundy flex items-center justify-center">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[icon]}</svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-ink leading-tight" style={{ fontSize: '1.1rem' }}>{title}</span>
        <span className="block font-sans text-stone/80 leading-snug" style={{ fontSize: '0.78rem' }}>{body}</span>
      </span>
      <span aria-hidden="true" className="text-gold" style={{ fontSize: '1.3rem' }}>&rsaquo;</span>
    </>
  )
}

interface Props {
  audience: Audience | null
  onOpen: (id: 'mehndi-rsvp' | 'travel-details') => void
  // Set on "/": each asks whose guest this is before showing that page.
  onWear?: (hash: string) => void
  onMakeup?: () => void
}

export default function Checklist({ audience, onOpen, onWear, onMakeup }: Props) {
  const { t } = useLang()
  const cfg = AUDIENCE_CONFIG[audience ?? 'bride']

  return (
    <section id="more" className="bg-paper px-4 md:px-8 py-10 scroll-mt-12">
      <div className="max-w-5xl mx-auto">
        <h2 className="font-serif italic text-ink leading-tight mb-5" style={{ fontSize: 'clamp(2rem, 7vw, 2.8rem)' }}>{t.ckHeading}</h2>
        <ul className="grid gap-2.5 md:grid-cols-2 lg:grid-cols-3">
          <li>
            {audience ? (
              <button type="button" onClick={() => onOpen('mehndi-rsvp')} className={rowCls}><Inner icon="mehndi" title={t.navMehndi} body={t.mrMehndiBody} /></button>
            ) : (
              <div className="h-full rounded-2xl bg-paper-light border border-thread-border/60 px-3.5 py-3">
                <p className="font-serif text-ink leading-tight" style={{ fontSize: '1.1rem' }}>{t.navMehndi}</p>
                <p className="font-sans text-stone/80 mb-2" style={{ fontSize: '0.78rem' }}>{t.ckPickSide}</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['bride', 'groom'] as const).map((a) => (
                    <Link key={a} href={`${AUDIENCE_CONFIG[a].route}#mehndi-rsvp`} className="min-h-[44px] flex items-center justify-center rounded-full border border-burgundy text-burgundy font-sans hover:bg-burgundy hover:text-paper-light transition-colors" style={{ fontSize: '0.82rem' }}>
                      {a === 'bride' ? t.swSakshi : t.swSahil}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </li>
          {audience === 'groom' && (
            <li><button type="button" onClick={() => onOpen('travel-details')} className={rowCls}><Inner icon="travel" title={t.mrTravelTitle} body={t.mrTravelBody} /></button></li>
          )}
          <li><Link href={cfg.themesRoute} onClick={onWear && ((ev) => { ev.preventDefault(); onWear('') })} className={rowCls}><Inner icon="dress" title={t.navDress} body={t.mrDressBody} /></Link></li>
          <li><button type="button" onClick={() => downloadCalendar()} className={rowCls}><Inner icon="calendar" title={t.ckCalTitle} body={t.ckCalBody} /></button></li>
          <li><Link href={cfg.makeupRoute} onClick={onMakeup && ((ev) => { ev.preventDefault(); onMakeup() })} className={rowCls}><Inner icon="makeup" title={t.navMakeup} body={t.mrMakeupBody} /></Link></li>
          {audience && (
            <>
              <li><Link href={cfg.faqRoute} className={rowCls}><Inner icon="faq" title={t.navFaq} body={t.mrFaqBody} /></Link></li>
              <li><a href={cfg.pdfPath} target="_blank" rel="noopener noreferrer" className={rowCls}><Inner icon="pdf" title={t.mrPdfTitle} body={t.mrPdfBody} /></a></li>
            </>
          )}
        </ul>
      </div>
    </section>
  )
}
