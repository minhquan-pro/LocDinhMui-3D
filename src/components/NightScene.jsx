import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'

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

const BACK = [
  [-40, 200, 100, 40],
  [170, 160, 115, 58],
  [330, 220, 90, 30],
  [900, 180, 108, 50],
  [1100, 190, 104, 44],
  [1290, 200, 96, 34],
]

// Mái cong: hai đầu đao vểnh lên
const roof = (cx, y, w, h) =>
  `M${cx - w / 2 - 26} ${y - 12}Q${cx - w / 2 - 6} ${y + 2} ${cx - w / 2 + 14} ${y - h}H${cx + w / 2 - 14}Q${cx + w / 2 + 6} ${y + 2} ${cx + w / 2 + 26} ${y - 12}L${cx + w / 2 + 8} ${y}H${cx - w / 2 - 8}Z`

// Cổng tam quan: cổng giữa hai tầng mái, hai cổng phụ, tường bao hai bên
const GATE = [
  'M0 220V176H1440V220Z',
  roof(720, 178, 1440, 4),
  'M470 220V140H590V220ZM850 220V140H970V220Z',
  roof(530, 142, 130, 20),
  roof(910, 142, 130, 20),
  'M636 220V108H804V220Z',
  roof(720, 110, 196, 26),
  'M676 108V64H764V108Z',
  roof(720, 66, 130, 24),
  'M714 42a6 6 0 1 0 12 0a6 6 0 1 0-12 0Z',
].join('')
const HALL = roof(720, 96, 560, 44) + 'M470 220V96H970V220Z'
const LIGHTS = [
  [693, 150, 54, 70],
  [508, 172, 44, 48],
  [888, 172, 44, 48],
  [702, 76, 36, 20],
]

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
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[linear-gradient(180deg,transparent_0,#0f1b3d_30vh,#1e2a5a_100%)]">
      {STARS.map((s, i) => (
        <span
          key={i}
          className="twinkle absolute rounded-full bg-giay"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size, animationDelay: `${s.delay}s`, animationDuration: `${s.duration}s` }}
        />
      ))}

      <div
        className="absolute top-28 left-[6%] size-12 md:left-[30%] rounded-full opacity-70 md:size-16"
        style={{ boxShadow: 'inset 10px -6px 0 0 #fff4e0, 0 0 48px 2px rgba(255, 244, 224, 0.16)' }}
      />

      <svg data-layer="back" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 bottom-0 h-[30svh] w-full">
        <path d={roofs(BACK) + HALL} fill="#16214a" />
      </svg>
      <svg data-layer="front" viewBox="0 0 1440 220" preserveAspectRatio="xMidYMax slice" className="absolute inset-x-0 -bottom-3 h-[24svh] w-full">
        <path d={GATE} fill="#0a1230" />
        <g style={{ filter: 'drop-shadow(0 0 8px #ffb347)' }}>
          {LIGHTS.map(([x, y, w, h], i) => (
            <path key={i} data-window d={`M${x} ${y + h}V${y + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y + h}Z`} fill="#ffcf6b" opacity="0.9" />
          ))}
        </g>
      </svg>
    </div>
  )
}
