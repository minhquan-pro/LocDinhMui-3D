import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { goatState } from '../../three/goatState.js'

// Cảnh cắt giấy quanh con dê 3D (#nam-dinh-mui), khung 600×600. Dê 3D đứng ở đỉnh đồi trước (y = 440).
const INK = '#6b4a33'
const CREAM = '#fff4e0'
const MAI = '#f2c14e'
const HILL_TOP = 440
const SHADOW = 'rgba(70,45,20,0.18)'

// Mảnh giấy: bóng đổ lệch xuống dưới + mảnh màu viền nâu mảnh
function Paper({ d, fill, ...rest }) {
  return (
    <g {...rest}>
      <path d={d} fill={SHADOW} transform="translate(0 6)" />
      <path d={d} fill={fill} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    </g>
  )
}

const CLOUD = 'M-60 10C-62-8-44-16-32-10-28-30 4-34 12-16 22-26 46-22 48-6 64-6 70 10 58 16H-52C-62 16-64 12-60 10Z'

function Flower({ x, y, r = 9, petal = MAI, heart = '#c8102e', n = 5 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: n }, (_, i) => (
        <ellipse key={i} cx="0" cy={-r * 0.62} rx={r * 0.42} ry={r * 0.62} transform={`rotate(${(360 / n) * i})`} fill={petal} stroke={INK} strokeWidth="1" />
      ))}
      <circle r={r * 0.3} fill={heart} />
    </g>
  )
}

// CSS animation ghi đè thuộc tính transform, nên vị trí nằm ở <g> ngoài, chỉ path bên trong đung đưa
const Tuft = ({ x, y, delay }) => (
  <g transform={`translate(${x} ${y})`}>
    <path
      className="meadow-sway"
      style={{ animationDelay: `${delay}s` }}
      d="M0 0C-2-10-6-16-11-20M0 0C0-12 2-19 4-25M0 0C3-9 8-14 13-16"
      fill="none"
      stroke="#4f7d3a"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </g>
)

// Dê con nhìn sang phải, chân chạm y = 0
function Kid({ refFn, onRun, delay }) {
  return (
    <g
      ref={refFn}
      role="button"
      tabIndex={0}
      aria-label="Dê con: chạm để dê chạy một vòng quanh đồi"
      className="meadow-kid cursor-pointer outline-none"
      onClick={onRun}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onRun())}
    >
      <ellipse cx="0" cy="2" rx="30" ry="5" fill={SHADOW} />
      {[-17, -8, 10, 18].map((x) => (
        <path key={x} d={`M${x} -14V0`} stroke={INK} strokeWidth="5" strokeLinecap="round" />
      ))}
      <circle cx="-27" cy="-33" r="5" fill={CREAM} stroke={INK} strokeWidth="1.5" />
      <ellipse cx="0" cy="-26" rx="28" ry="17" fill={CREAM} stroke={INK} strokeWidth="1.5" />
      <g className="meadow-graze" style={{ animationDelay: `${delay}s` }}>
        <path d="M14-36L22-44" stroke={CREAM} strokeWidth="11" strokeLinecap="round" />
        <path d="M27-55c-2-6 2-10 6-8M33-55c0-6 5-9 8-6" fill="none" stroke={MAI} strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="32" cy="-45" rx="13" ry="10.5" fill={CREAM} stroke={INK} strokeWidth="1.5" />
        <ellipse cx="21" cy="-46" rx="7" ry="3.5" transform="rotate(25 21 -46)" fill="#f4a6b8" stroke={INK} strokeWidth="1.2" />
        <circle cx="35" cy="-47" r="2" fill={INK} />
        <circle cx="44" cy="-41" r="1.4" fill="#ee8fa3" />
      </g>
    </g>
  )
}

// Dê con chạy một vòng elip quanh chân đồi rồi về chỗ; phía sau đồi thì nhỏ lại cho có chiều sâu
const LOOP = { cx: 300, cy: 545, a: 215, b: 35 }
const KIDS = [
  { angle: Math.PI * 0.9, scale: 1.5, delay: 0 },
  { angle: Math.PI * 0.07, scale: 1.35, delay: 2.3 },
]

function placeKid(el, angle, scale, dir, run) {
  const x = LOOP.cx + LOOP.a * Math.cos(angle)
  const depth = (Math.sin(angle) + 1) / 2
  const y = LOOP.cy + LOOP.b * Math.sin(angle) - (run ? Math.abs(Math.sin(angle * 7)) * 10 : 0)
  const s = scale * (0.78 + 0.22 * depth)
  el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(s * dir).toFixed(3)} ${s.toFixed(3)})`)
}

export default function GoatMeadow() {
  const kids = useRef([])
  const running = useRef([])
  const timer = useRef()
  const [bubble, setBubble] = useState(false)

  useEffect(() => {
    KIDS.forEach((k, i) => placeKid(kids.current[i], k.angle, k.scale, i ? -1 : 1, false))
    goatState.greet = () => {
      setBubble(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setBubble(false), 1500)
    }
    return () => {
      goatState.greet = null
      clearTimeout(timer.current)
      running.current.forEach((t) => t?.kill())
    }
  }, [])

  const run = (i) => {
    if (running.current[i]?.isActive() || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = kids.current[i]
    const k = KIDS[i]
    const p = { a: k.angle }
    el.classList.add('is-running')
    running.current[i] = gsap.to(p, {
      a: k.angle + Math.PI * 2,
      duration: 2.6,
      ease: 'power1.inOut',
      onUpdate: () => placeKid(el, p.a, k.scale, Math.sin(p.a) > 0 ? -1 : 1, true),
      onComplete: () => {
        el.classList.remove('is-running')
        placeKid(el, k.angle, k.scale, i ? -1 : 1, false)
      },
    })
  }

  return (
    <div className="relative mx-auto aspect-square w-full md:max-w-[min(100%,68svh)]">
      <svg viewBox="0 0 600 600" className="absolute inset-0 size-full overflow-visible" aria-hidden="false" role="group" aria-label="Cảnh đồi cỏ có con dê và đàn dê con">
        {/* Mặt trời buổi sáng + chữ MÙI viền mảnh */}
        <circle cx="300" cy="290" r="210" fill="#f6d88a" />
        <text x="300" y="300" textAnchor="middle" dominantBaseline="central" className="font-display" fontSize="200" fontWeight="800" fill="none" stroke="#5a3a2e" strokeWidth="2.5" opacity="0.15">
          MÙI
        </text>

        {[
          [150, 190, 1, 0],
          [470, 265, 0.8, -4],
          [205, 352, 0.6, -8],
        ].map(([x, y, s, delay]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <g className="meadow-cloud" style={{ animationDelay: `${delay}s` }}>
              <Paper d={CLOUD} fill={CREAM} />
            </g>
          </g>
        ))}

        {/* Đồi cỏ 3 lớp */}
        <Paper d="M0 600C6 500 110 420 300 414S594 500 600 600Z" fill="#7fae63" />
        <Paper d={`M40 600C60 505 170 ${HILL_TOP} 300 ${HILL_TOP}S540 505 560 600Z`} fill="#9bc37b" />
        <Paper d="M24 600C60 562 200 550 300 554S540 562 576 600Z" fill="#8cba6e" />
        {[
          [120, 470, 0],
          [205, 452, 0.7],
          [400, 452, 1.3],
          [480, 474, 0.4],
          [90, 565, 1],
          [515, 566, 0.2],
          [330, 560, 1.6],
        ].map(([x, y, d]) => (
          <Tuft key={x} x={x} y={y} delay={d} />
        ))}
        {[
          [170, 478, 8],
          [430, 482, 9],
          [250, 520, 7],
          [365, 512, 8],
          [520, 520, 7],
        ].map(([x, y, r]) => (
          <Flower key={x} x={x} y={y} r={r} petal="#ffd23f" heart="#a0522d" n={8} />
        ))}

        {/* Cành mai vươn vào từ góc trên phải + biển gỗ treo */}
        <g>
          <path d="M620 28C566 38 522 60 470 70 430 78 402 72 372 86" fill="none" stroke="#5a3424" strokeWidth="9" strokeLinecap="round" />
          <path d="M522 58C512 40 500 30 484 26M420 76C410 62 396 56 382 56" fill="none" stroke="#5a3424" strokeWidth="5" strokeLinecap="round" />
          <g className="meadow-sign">
            <path d="M455 72L414 120M455 72L496 120" stroke={INK} strokeWidth="1.5" />
            <Paper d="M398 118H512Q518 118 518 124V160Q518 166 512 166H398Q392 166 392 160V124Q392 118 398 118Z" fill="#c98f5a" />
            <path d="M400 132H508M400 150H508" stroke="#a8713f" strokeWidth="1" opacity="0.6" />
            <text x="455" y="143" textAnchor="middle" dominantBaseline="central" className="font-script" fontSize="21" fontWeight="700" fill="#3f2414">
              Đinh Mùi · 2027
            </text>
          </g>
          <Flower x={484} y={26} r={12} />
          <Flower x={530} y={50} r={14} />
          <Flower x={382} y={56} r={11} />
          <Flower x={590} y={36} r={13} />
          <circle cx="430" cy="68" r="5" fill={MAI} stroke={INK} />
          <circle cx="372" cy="88" r="4.5" fill={MAI} stroke={INK} />
        </g>

        {/* Hai dê con gặm cỏ ở chân đồi (ẩn trên mobile) */}
        <g className="max-md:hidden">
          {KIDS.map((k, i) => (
            <Kid key={i} refFn={(el) => (kids.current[i] = el)} onRun={() => run(i)} delay={k.delay} />
          ))}
        </g>
      </svg>

      {/* Neo con dê 3D: chân dê chạm đỉnh đồi trước */}
      <div data-anchor="goat" aria-hidden="true" className="pointer-events-none absolute top-[calc(73.3%-15.6svh)] left-1/2 size-2 -translate-x-1/2 max-md:top-[calc(73.3%-12.9svh)]" />

      <p
        aria-live="polite"
        className={`meadow-bubble pointer-events-none absolute top-[14%] left-[1%] z-20 max-w-[44%] rounded-2xl md:max-w-none md:whitespace-nowrap border-[1.5px] border-[#6b4a33] bg-[#fff4e0] px-4 py-2 font-display text-base font-bold shadow-[3px_3px_0_#6b4a33] md:text-lg ${bubble ? 'is-on' : ''}`}
      >
        {bubble ? 'Be-e-e! Chúc mừng năm mới!' : ''}
      </p>
    </div>
  )
}
