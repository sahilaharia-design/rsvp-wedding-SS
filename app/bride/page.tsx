import type { Metadata } from 'next'
import AudienceHome from '@/components/AudienceHome'

export const metadata: Metadata = {
  title: 'Sakshi & Dr. Sahil — Sakshi’s Guests',
  description: 'Day-wise itinerary coming soon. Explore our four celebrations and what to wear. Wed 20 – Thu 21 January 2027 · Pitampura, Delhi.',
  openGraph: {
    title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
    description: 'Day-wise itinerary coming soon. Explore our four celebrations and what to wear.',
    type: 'website',
    url: 'https://sakshisahil.com/bride',
    images: ['/opengraph-image'],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
    description: 'Day-wise itinerary coming soon. Explore our four celebrations and what to wear.',
    images: ['/opengraph-image'],
  },
}

export default function BridePage() {
  return <AudienceHome audience="bride" />
}
