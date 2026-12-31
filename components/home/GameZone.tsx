'use client'

// The bonus games, near the end of the page: something to stay for once the
// timings are sorted.
import { useLang } from '@/contexts/Language'
import { BONUS, useBonusText } from '@/components/peek/bonus'
import { useBest, type BonusId } from '@/lib/best'
import { buzz } from '@/lib/haptic'

function Best({ id }: { id: BonusId }) {
  const { t } = useLang()
  const best = useBest(id)
  return <span className="font-sans mt-1 text-[#FFE3A3] min-h-[1rem]" style={{ fontSize: '0.66rem' }}>{best === null ? '' : t.gzBest.replace('{n}', String(best))}</span>
}

export default function GameZone({ onPlay }: { onPlay: (index: number) => void }) {
  const { t } = useLang()
  const names = useBonusText()
  return (
    <section id="games" className="px-4 md:px-8 py-10 text-center text-[#FFF3E0] scroll-mt-12" style={{ background: 'radial-gradient(120% 90% at 50% 0%, #dc2a70 0%, #b0105a 50%, #700a48 100%)' }}>
      <div className="max-w-md mx-auto">
        <h2 className="font-serif italic leading-tight" style={{ fontSize: 'clamp(2rem,8vw,2.8rem)' }}>{t.gzHeading}</h2>
        <p className="font-sans opacity-90 mt-1 mb-5" style={{ fontSize: '0.88rem' }}>{t.gzSub}</p>
        <ul className="grid grid-cols-3 gap-2.5">
          {BONUS.map((b, i) => (
            <li key={b.id} className="flex">
              <button type="button" onClick={() => { buzz('tap'); onPlay(i) }}
                className="w-full flex flex-col items-center rounded-3xl border-2 border-[#FFD97A] bg-white/10 px-1.5 pt-4 pb-2.5 touch-manipulation transition-transform active:scale-95">
                <span aria-hidden="true" className="leading-none" style={{ fontSize: '2.4rem' }}>{b.icon}</span>
                <span className="font-serif leading-tight mt-2 text-balance" style={{ fontSize: '1.02rem' }}>{names[b.id]}</span>
                <Best id={b.id} />
                <span className="mt-auto rounded-full bg-[#FFD97A] text-burgundy font-sans font-bold px-3 py-1" style={{ fontSize: '0.74rem' }}>{t.pkPlay}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
