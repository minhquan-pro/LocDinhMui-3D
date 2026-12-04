import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { Lantern } from './splash/Lantern.jsx'

gsap.registerPlugin(ScrollTrigger, useGSAP)

function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

const rand = seeded(11)
const STARS = Array.from({ length: 70 }, () => ({
  left: rand() * 100,
  top: rand() * 60,
  size: 1 + rand() * 2,
  delay: -rand() * 4,
  duration: 2 + rand() * 3,
}))

const SAG = [4, 18]
const sagY = (x) => {
  const t = x / 100
  return (1 - t) * (1 - t) * SAG[0] + 2 * (1 - t) * t * SAG[1] + t * t * SAG[0]
}
const LANTERNS = [7, 21, 35, 50, 65, 79, 93]
const ON_PHONE = new Set([1, 3, 5])

const BACK = [
  [-40, 200, 100, 40],
  [170, 160, 115, 58],
  [330, 220, 90, 30],
  [560, 180, 108, 50],
  [760, 240, 92, 28],
  [1000, 190, 104, 44],
  [1200, 280, 96, 34],
]
const FRONT = [
  [0, 150, 120, 70],
  [150, 110, 140, 100],
  [260, 170, 110, 60],
  [430, 120, 135, 95],
  [550, 180, 115, 62],
  [730, 130, 140, 98],
  [860, 160, 120, 70],
  [1020, 120, 132, 92],
  [1140, 170, 112, 64],
  [1310, 140, 128, 88],
]
const WINDOWS = FRONT.filter((_, i) => i % 2 === 0 || i === 5).flatMap(([x, w, wall]) => [
  [x + w * 0.28, wall + 26],
  [x + w * 0.62, wall + 26],
])

function roofs(houses) {
  return houses
    .map(
      ([x, w, wall, ridge]) =>
        `M${x} 220V${wall}L${x - 16} ${wall}Q${x + 4} ${wall - 4} ${x + w * 0.2} ${ridge}H${x + w * 0.8}Q${x + w - 4} ${wall - 4} ${x + w + 16} ${wall}L${x + w} ${wall}V220Z`,
    )
    .join('')
}

export default function NightScene() {
  const ref = useRef()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const scrub = { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true }
        gsap.fromTo('[data-layer="back"]', { y: -40 }, { y: 40, ease: 'none', scrollTrigger: scrub })
        gsap.fromTo('[data-layer="front"]', { y: -12 }, { y: 12, ease: 'none', scrollTrigger: { ...scrub } })
        gsap.from('[data-window]', {
          opacity: 0,
          duration: 0.6,
          stagger: 0.25,
          scrollTrigger: { trigger: ref.current, start: 'top 55%' },
        })
      })
      return () => mm.revert()
    },
    { scope: ref },
  )

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[linear-gradient(180deg,#0f1b3d_0%,#1e2a5a_100%)]">
      {STARS.map((s, i) => (
        <span
          key={i}
          className="twinkle absolute rounded-full bg-giay"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }}
        />
      ))}

      <div
        className="absolute top-44 right-[10%] size-16 rounded-full opacity-70 md:size-20"
        style={{ boxShadow: 'inset -11px 7px 0 0 #fff4e0, 0 0 48px 2px rgba(255, 244, 224, 0.16)' }}
      />

      <div className="absolute inset-x-0 top-0 h-32">
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 size-full">
          <path d={`M0 ${SAG[0]}Q50 ${SAG[1]} 100 ${SAG[0]}`} fill="none" stroke="#7a0f14" strokeWidth="0.35" vectorEffect="non-scaling-stroke" />
        </svg>
        {LANTERNS.map((x, i) => (
          <div
            key={x}
            className={`absolute w-8 -translate-x-1/2 md:w-9 ${ON_PHONE.has(i) ? '' : 'hidden md:block'}`}
            style={{ left: `${x}%`, top: `${(sagY(x) / 40) * 100}%` }}
          >
            <div className="absolute top-[47%] left-1/2 size-28 -translate-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,110,70,0.42),transparent_65%)] md:size-36" />
            <Lantern className="relative w-full" delay={-i * 0.7} />
          </div>
        ))}
      </div>

      <svg data-layer="back" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[30svh] w-full">
        <path d={roofs(BACK)} fill="#16214a" />
      </svg>
      <svg data-layer="front" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 -bottom-3 h-[24svh] w-full">
        <path d={roofs(FRONT)} fill="#0a1230" />
        <g style={{ filter: 'drop-shadow(0 0 6px #ffb347)' }}>
          {WINDOWS.map(([x, y], i) => (
            <rect key={i} data-window x={x} y={y} width="14" height="18" rx="2" fill="#ffcf6b" />
          ))}
        </g>
      </svg>
    </div>
  )
}
