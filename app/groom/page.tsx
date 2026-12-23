import type { Metadata } from 'next'
import WeddingHome from '@/components/WeddingHome'

export const metadata: Metadata = {
  title: 'Sakshi & Dr. Sahil — Dr. Sahil’s Guests',
  description: 'Timings, venues, RSVP and travel details. Wed 20 – Fri 22 January 2027 · Pitampura, Delhi.',
  openGraph: {
    title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
    description: 'Press play, save the dates, RSVP and share your travel details.',
    type: 'website',
    url: 'https://sakshisahil.com/groom',
    images: ['/opengraph-image'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
    description: 'Press play, save the dates, RSVP and share your travel details.',
    images: ['/opengraph-image'],
  },
}

export default function GroomPage() {
  return <WeddingHome audience="groom" />
}
