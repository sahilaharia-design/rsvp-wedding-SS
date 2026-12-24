// A marigold and mango-leaf toran, the garland hung over a wedding doorway.
// One swag repeated across whatever width it is given, centred, decoration only.
const W = 92

// Points along the swag's curve (a quadratic from 0,4 through 46,34 to 92,4).
const BLOOMS = [0.09, 0.23, 0.36, 0.5, 0.64, 0.77, 0.91].map((t, i) => ({
  x: t * W,
  y: (1 - t) * (1 - t) * 4 + 2 * (1 - t) * t * 34 + t * t * 4,
  color: i % 2 ? '#ffd21f' : '#ff8c1a',
}))

function Leaf({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 4)`}>
      <path d="M0 0C9 9 8 24 0 36C-8 24-9 9 0 0Z" fill="#1f8a5b" />
      <path d="M0 3V31" stroke="#8fd6a8" strokeWidth="0.8" fill="none" />
    </g>
  )
}

export default function Toran({ id, className = '' }: { id: string; className?: string }) {
  return (
    <svg aria-hidden="true" width="100%" height="42" className={`pointer-events-none block ${className}`}>
      <defs>
        <pattern id={id} patternUnits="userSpaceOnUse" x="50%" width={W} height="42">
          <path d={`M0 4Q${W / 2} 34 ${W} 4`} stroke="#e7c583" strokeWidth="1" fill="none" />
          {/* drawn on both edges so the tiles join into whole leaves */}
          <Leaf x={0} />
          <Leaf x={W} />
          {BLOOMS.map((b) => (
            <g key={b.x}>
              <circle cx={b.x} cy={b.y} r="5.6" fill={b.color} stroke={b.color} strokeWidth="2.4" strokeDasharray="1.4 2" />
              <circle cx={b.x} cy={b.y} r="2.4" fill="#e8641a" opacity="0.75" />
            </g>
          ))}
          <circle cx="0" cy="4" r="4.5" fill="#d6115f" />
          <circle cx={W} cy="4" r="4.5" fill="#d6115f" />
        </pattern>
      </defs>
      <rect width="100%" height="42" fill={`url(#${id})`} />
    </svg>
  )
}
