import type { Metadata } from 'next'
import WeddingHome from '@/components/WeddingHome'

export const metadata: Metadata = {
  title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
  description: 'Are you excited? Our day-wise itinerary is coming soon. Wed 20 – Fri 22 January 2027 · Pitampura, Delhi.',
}

export default function Home() {
  return <WeddingHome audience={null} />
}
