import { useMemo } from 'react'
import { Blossom } from './Blossom.jsx'
import { scatter } from './layout.js'

const BRANCHES = [
  ['M40 720 C 70 600, 20 520, 90 430 C 140 370, 120 300, 170 240', 30],
  ['M90 430 C 150 420, 210 380, 260 330', 14],
  ['M120 330 C 70 300, 50 260, 30 200', 9],
  ['M170 240 C 210 200, 260 190, 320 150', 10],
  ['M170 240 C 150 180, 170 120, 140 60', 9],
  ['M260 330 C 290 320, 320 330, 345 300', 6],
  ['M260 330 C 270 280, 300 250, 310 220', 6],
  ['M215 200 C 230 175, 225 160, 245 140', 4],
  ['M155 150 C 130 130, 125 110, 110 95', 4],
]

const POINTS = [
  [140, 60], [160, 95], [150, 130], [125, 88], [108, 95], [320, 150], [295, 165], [270, 185], [332, 170], [240, 200],
  [245, 140], [228, 165], [345, 300], [330, 322], [310, 220], [300, 250], [285, 272], [260, 330], [235, 355], [210, 378],
  [30, 200], [45, 240], [60, 275], [24, 225], [180, 215], [200, 238], [95, 300], [112, 398], [150, 418], [190, 395],
  [62, 212], [300, 198], [173, 172], [356, 288], [137, 34],
]

const LIXI = [[300, 250], [190, 395], [332, 170]]

function MiniLixi({ x, y, i }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="splash-swing" style={{ animationDelay: `${i * -0.8}s` }}>
        <line x1="0" y1="0" x2="0" y2="22" stroke="#7a0f14" strokeWidth="1.2" />
        <rect x="-11" y="22" width="22" height="31" rx="2.5" fill="#C8102E" stroke="#E8B64C" strokeWidth="1.5" />
        <path d="M-11 25 L0 33 L11 25" fill="none" stroke="#E8B64C" strokeWidth="1.2" />
        <circle cx="0" cy="42" r="5" fill="#FFD23F" />
      </g>
    </g>
  )
}

function Tree({ kind, seed, className }) {
  const flowers = useMemo(() => scatter(POINTS, seed), [seed])
  return (
    <svg viewBox="0 0 370 720" className={`splash-shadow ${className}`} aria-hidden="true" preserveAspectRatio="xMinYMax meet">
      {BRANCHES.map(([d, w]) => (
        <g key={d}>
          <path d={d} fill="none" stroke="#3d2418" strokeWidth={w} strokeLinecap="round" />
          <path d={d} fill="none" stroke="#6b4030" strokeWidth={w * 0.28} strokeLinecap="round" transform="translate(-2 -1)" opacity="0.7" />
        </g>
      ))}
      {kind === 'mai' && LIXI.map(([x, y], i) => <MiniLixi key={i} x={x} y={y} i={i} />)}
      {flowers.map((f, i) => (
        <Blossom key={i} {...f} kind={kind} />
      ))}
    </svg>
  )
}

export function DaoTree({ className = '' }) {
  return <Tree kind="dao" seed={11} className={className} />
}

export function MaiTree({ className = '' }) {
  return <Tree kind="mai" seed={29} className={`-scale-x-100 ${className}`} />
}
