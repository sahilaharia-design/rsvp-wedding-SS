'use client'

// The one home page, used by /, /bride and /groom, in the order a guest needs
// it: when and where, what to wear, how to get there, what to do before coming.
// `audience` is null on "/"; the header switch moves between the three.
import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import { useLang } from '@/contexts/Language'
import { useMusic } from '@/contexts/Music'
import type { Audience } from '@/lib/audience'
import { EVENTS, type EventId } from '@/lib/events'
import SiteHeader from '@/components/SiteHeader'
import BottomTabBar from '@/components/BottomTabBar'
import HashtagMarquee from '@/components/HashtagMarquee'
import PartyHero from '@/components/home/PartyHero'
import Schedule from '@/components/home/Schedule'
import Venues from '@/components/home/Venues'
import Checklist from '@/components/home/Checklist'
import PhotoLove from '@/components/home/PhotoLove'
import SaveDates from '@/components/home/SaveDates'
import GameZone from '@/components/home/GameZone'
import Curtain from '@/components/home/Curtain'
import SidePicker, { type SideAsk } from '@/components/home/SidePicker'
import { useBackToClose } from '@/lib/useBackToClose'
import { saveSide } from '@/lib/savedSide'

// The story and the two forms load only when a guest opens them.
const StoryPlayer = dynamic(() => import('@/components/story/StoryPlayer'), { ssr: false })
const MehndiRSVPSection = dynamic(() => import('@/components/MehndiRSVPSection'), { ssr: false })
const TravelDetailsSection = dynamic(() => import('@/components/TravelDetailsSection'), { ssr: false })
const GameShow = dynamic(() => import('@/components/peek/GameShow'), { ssr: false })
const BonusShow = dynamic(() => import('@/components/peek/BonusShow'), { ssr: false })
const PlayNudge = dynamic(() => import('@/components/peek/PlayNudge'), { ssr: false })

// Which celebrations this guest has already unwrapped (kept on their device).
const OPENED_KEY = 'ss-unwrapped'
const PEEKED_KEY = 'ss-peeks'

type Panel = 'mehndi-rsvp' | 'travel-details'

// Scroll to a panel once its lazily loaded form is on the page.
function scrollWhenReady(id: string, tries = 40) {
  const el = document.getElementById(id)
  if (el) { el.scrollIntoView({ behavior: 'instant', block: 'start' }); return }
  if (tries > 0) setTimeout(() => scrollWhenReady(id, tries - 1), 100)
}

export default function WeddingHome({ audience }: { audience: Audience | null }) {
  const { t } = useLang()
  const [open, setOpen] = useState<Record<Panel, boolean>>({ 'mehndi-rsvp': false, 'travel-details': false })

  const [story, setStory] = useState(false)
  const [opened, setOpened] = useState<EventId[]>([])
  const music = useMusic()
  const [peeked, setPeeked] = useState<EventId[]>([])
  // Which game is open: an index into EVENTS, EVENTS.length for the pass.
  const [game, setGame] = useState<number | null>(null)
  const closeGame = useCallback(() => setGame(null), [])
  // Which bonus game is open: an index into BONUS.
  const [bonus, setBonus] = useState<number | null>(null)
  const closeBonus = useCallback(() => setBonus(null), [])

  useEffect(() => { if (audience) saveSide(audience) }, [audience])

  // On "/" an Outfits or Makeup tap asks whose guest this is first.
  const [ask, setAsk] = useState<SideAsk | null>(null)
  const closeAsk = useCallback(() => setAsk(null), [])
  const askOutfits = audience ? undefined : (hash: string) => setAsk({ page: 'themes', hash })
  const askMakeup = audience ? undefined : () => setAsk({ page: 'makeup', hash: '' })

  useEffect(() => {
    try { setPeeked(JSON.parse(localStorage.getItem(PEEKED_KEY) ?? '[]')) } catch { /* storage blocked */ }
  }, [])
  const played = useCallback((id: EventId) => {
    setPeeked((s) => {
      if (s.includes(id)) return s
      const next = [...s, id]
      try { localStorage.setItem(PEEKED_KEY, JSON.stringify(next)) } catch { /* storage blocked */ }
      return next
    })
  }, [])

  useEffect(() => {
    let saved: EventId[] = []
    try { saved = JSON.parse(localStorage.getItem(OPENED_KEY) ?? '[]') } catch { /* storage blocked */ }
    const linked = EVENTS.find((e) => window.location.hash === `#ev-${e.id}`)?.id
    setOpened(EVENTS.map((e) => e.id).filter((id) => saved.includes(id) || id === linked))
    if (linked) scrollWhenReady(`ev-${linked}`)
  }, [])

  const unwrap = useCallback((ids: EventId[]) => {
    setOpened((s) => {
      const next = EVENTS.map((e) => e.id).filter((id) => s.includes(id) || ids.includes(id))
      try { localStorage.setItem(OPENED_KEY, JSON.stringify(next)) } catch { /* storage blocked */ }
      return next
    })
  }, [])

  const showTimings = useCallback(() => {
    unwrap(EVENTS.map((e) => e.id))
    setTimeout(() => document.getElementById('schedule')?.scrollIntoView({ behavior: 'smooth' }), 150)
  }, [unwrap])

  // Music has to start inside the click that opens the story. If it was off
  // before, the story switches it off again on closing.
  const startedMusic = useRef(false)
  const playStory = () => { startedMusic.current = !music.playing; music.play(); setStory(true) }
  const closeStory = () => { if (startedMusic.current) music.pause(); setStory(false) }

  // The phone's back button closes whichever popup is up.
  useBackToClose(story || game !== null || bonus !== null || ask !== null, () => {
    if (story) closeStory()
    setGame(null)
    setBonus(null)
    setAsk(null)
  })

  const openPanel = useCallback((id: Panel) => {
    setOpen((s) => ({ ...s, [id]: true }))
    scrollWhenReady(id)
  }, [])

  // Links that must keep working: #mehndi-rsvp and #travel-details (printed in
  // the guest PDFs and used by the FAQ and other pages), plus the tab bar.
  useEffect(() => {
    const handle = (hash: string) => {
      const id = hash.replace('#', '')
      if (id !== 'mehndi-rsvp' && id !== 'travel-details') return
      if (!audience) { window.location.replace(`/groom#${id}`); return }
      openPanel(id)
    }
    handle(window.location.hash)
    const onHash = () => handle(window.location.hash)
    const onOpen = (e: Event) => handle((e as CustomEvent<string>).detail)
    window.addEventListener('hashchange', onHash)
    window.addEventListener('ss-open', onOpen)
    return () => { window.removeEventListener('hashchange', onHash); window.removeEventListener('ss-open', onOpen) }
  }, [audience, openPanel])

  return (
    <>
      <Curtain audience={audience} />
      <SiteHeader audience={audience} />
      <main className="pt-[108px] md:pt-[62px] pb-16">
        <PartyHero audience={audience} played={peeked} onPlay={playStory} onSkip={showTimings} onGame={setGame} />
        <SaveDates audience={audience} onOpen={openPanel} />
        <Schedule audience={audience} opened={opened} onOpen={(id) => unwrap([id])} onOpenAll={() => unwrap(EVENTS.map((e) => e.id))} onWear={askOutfits} />
        <Venues audience={audience} />
        <Checklist audience={audience} onOpen={openPanel} onWear={askOutfits} onMakeup={askMakeup} />

        {open['travel-details'] && <TravelDetailsSection />}
        {open['mehndi-rsvp'] && audience && <MehndiRSVPSection audience={audience} />}

        <GameZone onPlay={setBonus} />
        <PhotoLove />
        <HashtagMarquee audience={audience ?? 'groom'} />

        <footer className="px-6 py-6 text-center bg-paper border-t border-thread-border/60">
          <p className="font-sans text-stone" style={{ fontSize: '0.86rem' }}>
            <span className="font-display text-burgundy mr-2" style={{ fontSize: '1.4rem' }}>S&nbsp;&amp;&nbsp;S</span>
            {audience === 'bride' ? t.brideEventDates : t.eventDates} &middot; {t.cityFull}
          </p>
        </footer>
      </main>
      <BottomTabBar audience={audience} onWear={askOutfits} />
      {ask && <SidePicker {...ask} onClose={closeAsk} />}
      <PlayNudge played={peeked} busy={game !== null || bonus !== null || story || ask !== null} quiet={open['mehndi-rsvp'] || open['travel-details']} onPlay={setGame} />
      {game !== null && <GameShow start={game} played={peeked} onDone={played} onClose={closeGame} onWatch={() => { closeGame(); playStory() }} onBonus={() => { closeGame(); setBonus(0) }} />}
      {bonus !== null && <BonusShow start={bonus} onClose={closeBonus} />}
      {story && <StoryPlayer audience={audience} onClose={closeStory} onDetails={showTimings} />}
    </>
  )
}
