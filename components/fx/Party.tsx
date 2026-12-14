'use client'

// Wedding confetti on one canvas: a gentle rain, cannons from the two bottom
// corners and (for the wedding) fireworks, coloured and shaped per celebration.
// Fills its positioned parent, ignores taps, pauses when off screen and is
// skipped for people who prefer reduced motion.
import { useEffect, useRef } from 'react'
import type { EventId } from '@/lib/events'

export type PartyTheme = EventId | 'party' | 'petals'
type Shape = 'paper' | 'petal' | 'leaf' | 'flower' | 'star' | 'ring' | 'dot' | 'puff'

const THEMES: Record<PartyTheme, { colors: string[]; shapes: Shape[]; fireworks?: boolean }> = {
  petals: { colors: ['#ffb3cf', '#ffd84d', '#fff3e0', '#ff9a3d'], shapes: ['petal', 'petal', 'petal', 'flower', 'dot'] },
  party: { colors: ['#FFD84D', '#ffffff', '#ff2e7e', '#2ed3a1', '#7c4dff', '#ff8a1f'], shapes: ['paper', 'paper', 'petal', 'star', 'dot'] },
  bloom: { colors: ['#b6e36a', '#ffc7d9', '#ffe9c2', '#4fbf8b', '#ffffff'], shapes: ['leaf', 'leaf', 'flower', 'paper', 'petal'] },
  promise: { colors: ['#ffd76a', '#ffffff', '#c48bff', '#ff6fb5', '#8ec5ff'], shapes: ['star', 'star', 'ring', 'paper', 'dot'] },
  romance: { colors: ['#ffe14d', '#ffb300', '#ff3d84', '#ffffff', '#ff7a00'], shapes: ['flower', 'flower', 'puff', 'petal', 'paper'] },
  legacy: { colors: ['#ffd76a', '#fff3d6', '#ff7aa2', '#e9b949', '#ffffff'], shapes: ['petal', 'petal', 'paper', 'ring', 'star'], fireworks: true },
}

interface Bit {
  x: number; y: number; vx: number; vy: number; g: number; drag: number
  r: number; vr: number; flip: number; vflip: number; size: number
  color: string; shape: Shape; life: number; spark?: boolean
}

function draw(c: CanvasRenderingContext2D, b: Bit) {
  const s = b.size
  c.save()
  c.translate(b.x, b.y)
  c.rotate(b.r)
  c.globalAlpha = Math.min(1, b.life) * (b.shape === 'puff' ? 0.45 : 1)
  c.fillStyle = c.strokeStyle = b.color
  c.beginPath()
  switch (b.shape) {
    case 'paper': c.scale(1, Math.cos(b.flip)); c.fillRect(-s / 2, -s * 0.7, s, s * 1.4); break
    case 'petal': c.scale(Math.cos(b.flip), 1); c.moveTo(0, -s); c.bezierCurveTo(s, -s * 0.5, s * 0.6, s * 0.8, 0, s); c.bezierCurveTo(-s * 0.6, s * 0.8, -s, -s * 0.5, 0, -s); c.fill(); break
    case 'leaf': c.scale(Math.cos(b.flip), 1); c.moveTo(0, -s * 1.2); c.quadraticCurveTo(s, 0, 0, s * 1.2); c.quadraticCurveTo(-s, 0, 0, -s * 1.2); c.fill(); break
    case 'flower':
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; c.moveTo(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55); c.arc(Math.cos(a) * s * 0.55, Math.sin(a) * s * 0.55, s * 0.45, 0, 7) }
      c.fill(); c.beginPath(); c.fillStyle = '#ffb300'; c.arc(0, 0, s * 0.35, 0, 7); c.fill(); break
    case 'star':
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; const rr = i % 2 ? s * 0.3 : s * (0.9 + 0.3 * Math.sin(b.flip)); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) }
      c.fill(); break
    case 'ring': c.lineWidth = s * 0.22; c.scale(Math.cos(b.flip), 1); c.arc(0, 0, s * 0.7, 0, 7); c.stroke(); break
    case 'puff': c.arc(0, 0, s * 1.8, 0, 7); c.fill(); break
    default: c.arc(0, 0, s * 0.45, 0, 7); c.fill()
  }
  c.restore()
}

interface Props {
  theme?: PartyTheme
  /** Pieces per second drifting down. 0 = none. */
  rain?: number
  /** Fire the two corner cannons as it appears. */
  cannons?: boolean
  className?: string
}

export default function Party({ theme = 'party', rain = 0, cannons = false, className = 'absolute inset-0' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const c = canvas?.getContext('2d')
    if (!canvas || !c || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { colors, shapes, fireworks } = THEMES[theme]
    const rand = (a: number, b: number) => a + Math.random() * (b - a)
    const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]
    let w = 0
    let h = 0
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth; h = canvas.clientHeight
      canvas.width = w * dpr; canvas.height = h * dpr
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size()
    const resize = new ResizeObserver(size)
    resize.observe(canvas)

    const bits: Bit[] = []
    const piece = (p: Partial<Bit>): Bit => ({
      x: 0, y: 0, vx: 0, vy: 0, g: 60, drag: 0.6, r: rand(0, 6), vr: rand(-4, 4), flip: rand(0, 6), vflip: rand(3, 9),
      size: rand(5, 9), color: pick(colors), shape: pick(shapes), life: 6, ...p,
    })
    const cannon = (side: 1 | -1) => {
      for (let i = 0; i < 70; i++) {
        const speed = rand(0.55, 1.25) * h
        const angle = rand(0.16, 0.75) // from vertical, leaning inwards
        bits.push(piece({ x: side === 1 ? -8 : w + 8, y: h * 0.96, vx: side * Math.sin(angle) * speed * 1.25, vy: -Math.cos(angle) * speed * 1.6, g: h * 0.75, drag: 1.5, life: rand(2.4, 3.8) }))
      }
    }
    const firework = () => {
      const x = rand(w * 0.15, w * 0.85); const y = rand(h * 0.08, h * 0.4); const color = pick(colors)
      for (let i = 0; i < 46; i++) {
        const a = (i / 46) * Math.PI * 2; const v = rand(90, 190)
        bits.push(piece({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 70, drag: 1.7, size: rand(2.5, 4.5), color, shape: 'dot', life: rand(0.9, 1.5), spark: true }))
      }
    }
    if (cannons) { cannon(1); cannon(-1) }

    let last = 0
    let owed = rain ? rain * 1.5 : 0
    let nextRocket = 0.35
    let frame = 0
    let visible = true
    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016
      last = now
      owed += rain * dt
      while (owed >= 1) {
        owed -= 1
        bits.push(piece({ x: rand(0, w), y: rand(-h * 0.25, -10), vx: rand(-30, 30), vy: rand(50, 120), g: 18, drag: 0.15, life: rand(6, 9) }))
      }
      if (fireworks) { nextRocket -= dt; if (nextRocket <= 0) { firework(); nextRocket = rand(0.7, 1.2) } }
      c.clearRect(0, 0, w, h)
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i]
        const slow = Math.exp(-b.drag * dt)
        b.vx *= slow; b.vy = b.vy * slow + b.g * dt
        b.x += b.vx * dt + (b.spark ? 0 : Math.sin(b.flip * 0.6) * 0.5)
        b.y += b.vy * dt
        b.r += b.vr * dt; b.flip += b.vflip * dt; b.life -= dt
        if (b.life <= 0 || b.y > h + 30) { bits.splice(i, 1); continue }
        draw(c, b)
      }
      if (visible && (rain || fireworks || bits.length)) frame = requestAnimationFrame(tick)
      else frame = 0
    }
    const start = () => { if (!frame) { last = 0; frame = requestAnimationFrame(tick) } }
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start() })
    seen.observe(canvas)
    start()

    return () => { cancelAnimationFrame(frame); resize.disconnect(); seen.disconnect() }
  }, [theme, rain, cannons])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none w-full h-full ${className}`} />
}
