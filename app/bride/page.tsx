import type { Metadata } from 'next'
import WeddingHome from '@/components/WeddingHome'

export const metadata: Metadata = {
  title: 'Sakshi & Dr. Sahil — Sakshi’s Guests',
  description: 'Timings, venues, outfits and Mehndi RSVP. Wed 20 – Thu 21 January 2027 · Pitampura, Delhi.',
  openGraph: {
    title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
    description: 'Press play, save the dates and RSVP for Mehndi.',
    type: 'website',
    url: 'https://sakshisahil.com/bride',
    images: ['/opengraph-image'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
    description: 'Press play, save the dates and RSVP for Mehndi.',
    images: ['/opengraph-image'],
  },
}

export default function BridePage() {
  return <WeddingHome audience="bride" />
}
