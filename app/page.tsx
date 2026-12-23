import type { Metadata } from 'next'
import WeddingHome from '@/components/WeddingHome'

export const metadata: Metadata = {
  title: 'Sakshi & Dr. Sahil — #SakshiKoMilaKinara',
  description: 'Are you excited? Press play, win your pass and save the dates. January 2027 · Delhi.',
}

export default function Home() {
  return <WeddingHome audience={null} />
}
