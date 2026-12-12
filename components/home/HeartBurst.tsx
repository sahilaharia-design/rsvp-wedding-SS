'use client'

// Small floating-hearts "pop". Render inside a `relative` parent and pass a
// number that goes up on every tap; each new number plays one burst.
import { motion, useReducedMotion } from 'framer-motion'

const BITS = [
  { x: -64, y: -90, s: 1.1, r: -30, d: 0 },
  { x: -30, y: -128, s: 0.8, r: -12, d: 0.04 },
  { x: 2, y: -104, s: 1.35, r: 6, d: 0.02 },
  { x: 36, y: -134, s: 0.9, r: 18, d: 0.07 },
  { x: 66, y: -86, s: 1.05, r: 32, d: 0.03 },
  { x: -48, y: -52, s: 0.7, r: -40, d: 0.09 },
  { x: 50, y: -48, s: 0.75, r: 40, d: 0.1 },
]
const COLORS = ['#ED237A', '#F3D9A4', '#E8C5BE', '#E2971F']

export default function HeartBurst({ tick }: { tick: number }) {
  const reduce = useReducedMotion()
  if (!tick || reduce) return null
  return (
    <span key={tick} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-20">
      {BITS.map((b, i) => (
        <motion.svg
          key={i} viewBox="0 0 24 24" width="22" height="22" fill={COLORS[i % COLORS.length]}
          className="absolute -ml-[11px] -mt-[11px]"
          initial={{ x: 0, y: 0, scale: 0.3, rotate: 0, opacity: 1 }}
          animate={{ x: b.x, y: b.y, scale: b.s, rotate: b.r, opacity: 0 }}
          transition={{ duration: 1.1, delay: b.d, ease: 'easeOut' }}
        >
          <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 5 6.4 5c2 0 3.5 1 4.6 2.6C12.1 6 13.6 5 15.6 5 19 5 21.1 8.4 19.6 11.8 17.5 16.4 12 21 12 21z" />
        </motion.svg>
      ))}
    </span>
  )
}
