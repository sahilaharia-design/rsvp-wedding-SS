// Whose guest is looking: decided by the route, never by hidden state.
// null on "/" and anywhere that is not side-specific.
import { usePathname } from 'next/navigation'
import type { Audience } from '@/lib/audience'

export const sideFromPath = (path: string): Audience | null =>
  path.startsWith('/bride') ? 'bride' : path.startsWith('/groom') ? 'groom' : null

export const useSide = () => sideFromPath(usePathname())
