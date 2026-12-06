import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react'
import { Blossom } from './splash/Blossom.jsx'
import { Lantern } from './splash/Lantern.jsx'
import { themes } from '../themes.js'
import { drawPattern, loadCanvasFonts } from '../three/patterns.js'
import { BRANCHES, FLOWERS, SLOTS, TREE_H, TREE_W, dropKeyframes, slotThemes } from '../lib/hailoc.js'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const px = (x) => `${(x / TREE_W) * 100}%`
const py = (y) => `${(y / TREE_H) * 100}%`
// Bao rộng 5.4% bề ngang cây, tỉ lệ 1:2 → cao ≈ 97 đơn vị viewBox
const BAO_W = 5.4
const BAO_H = (BAO_W / 100) * TREE_W * 2
const LANTERNS = [
  [1, 232, 404],
  [5, 692, 445],
  [3, 516, 204],
]
const TAG = { branch: 4, x: 505, y: 378 }
const PETALS = Array.from({ length: 7 }, (_, i) => ({ left: 12 + i * 12.5, delay: -i * 1.9, dur: 9 + (i % 3) * 2.5, drift: `${(i % 2 ? 1 : -1) * (30 + i * 6)}px` }))

// Ảnh 4 mẫu bao vẽ một lần từ chính hoạ tiết bao 3D
let cache = null
function paintAll() {
  return themes.map((t) => {
    const c = document.createElement('canvas')
    c.width = 96
    c.height = 192
    drawPattern(c.getContext('2d'), t, c.width, c.height)
    return c.toDataURL()
  })
}
function useBaoImages() {
  const [urls, setUrls] = useState(() => (cache ??= paintAll()))
  useEffect(() => {
    loadCanvasFonts().then(() => setUrls((cache = paintAll())))
  }, [])
  return urls
}

function Wood({ d }) {
  return (
    <>
      <path d={d} fill="none" stroke="#3b1c0e" strokeWidth="15" strokeLinecap="round" />
      <path d={d} fill="none" stroke="#6b3a1f" strokeWidth="4" strokeLinecap="round" transform="translate(-2 -3)" opacity="0.7" />
    </>
  )
}

function Trunk() {
  const trunk = 'M450 880C405 800 480 720 440 640S470 500 455 410'
  return (
    <svg viewBox={`0 0 ${TREE_W} ${TREE_H}`} className="absolute inset-0 size-full" aria-hidden="true">
      <path d={trunk} fill="none" stroke="#3b1c0e" strokeWidth="46" strokeLinecap="round" />
      <path d="M450 700C420 620 470 520 455 420" fill="none" stroke="#3b1c0e" strokeWidth="30" strokeLinecap="round" />
      <path d={trunk} fill="none" stroke="#6b3a1f" strokeWidth="9" strokeLinecap="round" transform="translate(-9 -4)" opacity="0.6" />
      {/* Chậu sứ lam */}
      <ellipse cx="450" cy="988" rx="120" ry="10" fill="#050a1c" opacity="0.6" />
      <path d="M318 868H582L560 960Q556 984 530 986H370Q344 984 340 960Z" fill="#eef1f6" />
      <rect x="306" y="852" width="288" height="26" rx="10" fill="#f7f8fb" stroke="#1f4fa3" strokeWidth="4" />
      <path d="M332 900H568M344 952H556" stroke="#1f4fa3" strokeWidth="5" />
      <g fill="none" stroke="#1f4fa3" strokeWidth="4" strokeLinecap="round">
        <path d="M380 928q12-18 24 0t24 0 24 0 24 0 24 0 24 0" />
        <circle cx="450" cy="926" r="11" />
      </g>
      <path d="M326 872 345 960" stroke="#fff" strokeWidth="6" opacity="0.6" strokeLinecap="round" />
    </svg>
  )
}

function NameTag({ name, from }) {
  const ref = useRef()
  useLayoutEffect(() => {
    if (!from || reducedMotion || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const dx = from.left + from.width / 2 - (r.left + r.width / 2)
    const dy = from.top - r.top
    ref.current.animate(
      [{ transform: `translate(${dx}px, ${dy}px) rotate(-14deg) scale(1.6)`, opacity: 0.6 }, { transform: 'translate(0, -30px) rotate(6deg) scale(1)', opacity: 1, offset: 0.75 }, { transform: 'none', opacity: 1 }],
      { duration: 1000, easing: 'cubic-bezier(.2,.8,.2,1)' },
    )
  }, [from])
  return (
    <div ref={ref} className="absolute flex w-[15%] -translate-x-1/2 flex-col items-center" style={{ left: px(TAG.x), top: py(TAG.y) }}>
      <span className="h-[2.4cqw] w-px bg-[#e8b64c]" />
      <div className="name-tag w-full rounded-md border-2 border-nhu bg-son px-[0.6cqw] pt-[0.5cqw] pb-[0.8cqw] text-center text-giay shadow-[0_6px_14px_rgb(0_0_0/0.45)]">
        <span className="mx-auto mb-[0.3cqw] block size-[0.9cqw] rounded-full bg-[#7a0f14]" />
        <p className="font-script text-[2.1cqw] leading-tight font-bold break-words">{name}</p>
      </div>
    </div>
  )
}

const Mai = forwardRef(function MaiTree({ className = '', selected, picked, name, tagFrom, lit, onTryPick, onDropped }, ref) {
  const urls = useBaoImages()
  const rootRef = useRef()
  const shakeRef = useRef()
  const baoRefs = useRef([])
  const drag = useRef(null)
  const busy = useRef(false)
  const kinds = slotThemes(SLOTS.length, selected, themes.length)

  const nudge = (i) => {
    const img = baoRefs.current[i]?.querySelector('img')
    img?.animate([{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '12deg' }, { rotate: '-8deg' }, { rotate: '0deg' }], { duration: 500 })
  }

  const petalBurst = (x, y) => {
    const root = rootRef.current
    for (let k = 0; k < 6; k++) {
      const p = document.createElement('span')
      p.className = 'pointer-events-none absolute size-[1.1cqw] rounded-[50%_0] bg-[#ffd23f]'
      p.style.left = `${x}px`
      p.style.top = `${y}px`
      root.appendChild(p)
      const dx = (Math.random() - 0.5) * 160
      p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px, ${180 + Math.random() * 160}px) rotate(${360 + Math.random() * 360}deg)`, opacity: 0 }], {
        duration: 1400 + Math.random() * 800,
        easing: 'cubic-bezier(.3,.1,.6,1)',
      }).onfinish = () => p.remove()
    }
  }

  const pick = (i) => {
    if (busy.current || picked !== null) return
    if (!onTryPick(i)) return nudge(i)
    busy.current = true
    // Ẩn bao trên cành ngay (chỉ đứt) — React đặt lại cùng thuộc tính khi picked = i, gỡ khi picked = null
    baoRefs.current[i].setAttribute('data-picked', 'true')
    const img = baoRefs.current[i].querySelector('img')
    if (reducedMotion) {
      busy.current = false
      return onDropped(i, kinds[i])
    }
    const root = rootRef.current.getBoundingClientRect()
    const r = img.getBoundingClientRect()
    const ghost = img.cloneNode()
    Object.assign(ghost.style, { position: 'absolute', left: `${r.left - root.left}px`, top: `${r.top - root.top}px`, width: `${r.width}px`, height: `${r.height}px`, zIndex: 30, pointerEvents: 'none' })
    ghost.className = 'rounded-[2px] shadow-[0_10px_24px_rgb(0_0_0/0.5)]'
    rootRef.current.appendChild(ghost)
    const dx = root.width / 2 - (r.left - root.left + r.width / 2)
    const dy = root.height * 0.74 - (r.top - root.top + r.height / 2)
    petalBurst(r.left - root.left + r.width / 2, r.top - root.top)
    shakeRef.current.animate([{ rotate: '0deg' }, { rotate: '0.9deg' }, { rotate: '-0.7deg' }, { rotate: '0.3deg' }, { rotate: '0deg' }], { duration: 700, easing: 'ease-out' })
    ghost.animate(dropKeyframes(dx, dy), { duration: 950, easing: 'linear', fill: 'forwards' }).onfinish = () => {
      busy.current = false
      onDropped(i, kinds[i])
      setTimeout(() => ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).onfinish = () => ghost.remove(), 350)
    }
  }

  useImperativeHandle(ref, () => ({
    pickRandom() {
      const visible = SLOTS.map((s, i) => i).filter((i) => baoRefs.current[i]?.offsetParent !== null)
      pick(visible[Math.floor(Math.random() * visible.length)])
    },
    focusFirst() {
      baoRefs.current.find((b) => b?.offsetParent !== null)?.focus({ preventScroll: true })
    },
  }))

  const onPointerDown = (e) => (drag.current = { y: e.clientY, id: e.pointerId })
  const onPointerMove = (e, i) => {
    const d = drag.current
    if (d && d.id === e.pointerId && e.clientY - d.y > 28) {
      drag.current = null
      d.done = true
      pick(i)
    }
  }

  return (
    <div ref={rootRef} data-lit={lit || undefined} className={`mai-tree @container relative aspect-[9/10] ${className}`}>
      <div aria-hidden="true" className="tree-glow pointer-events-none absolute inset-[8%_4%_22%] rounded-full bg-[radial-gradient(closest-side,rgb(255_196_90/0.32),rgb(255_140_60/0.12)_55%,transparent)]" />
      <div ref={shakeRef} className="absolute inset-0 origin-[50%_95%]">
        <Trunk />
        {BRANCHES.map((b, bi) => (
          <div
            key={bi}
            className="mai-branch pointer-events-none absolute inset-0"
            style={{ transformOrigin: `${px(b.base[0])} ${py(b.base[1])}`, animationDuration: `${b.dur}s`, animationDelay: `${-bi * 1.3}s` }}
          >
            <svg viewBox={`0 0 ${TREE_W} ${TREE_H}`} className="absolute inset-0 size-full" aria-hidden="true">
              <Wood d={b.d} />
              {FLOWERS[bi].map((f, k) => (
                <Blossom key={k} {...f} kind="mai" />
              ))}
            </svg>
            {LANTERNS.filter(([l]) => l === bi).map(([, x, y]) => (
              <div key={x} aria-hidden="true" className="absolute w-[5.5%] -translate-x-1/2" style={{ left: px(x), top: py(y) }}>
                <div className="lantern-glow absolute top-[48%] left-1/2 size-[420%] -translate-1/2 rounded-full bg-[radial-gradient(circle,rgb(255_110_70/0.5),transparent_62%)]" />
                <Lantern className="relative w-full" delay={-bi * 0.8} />
              </div>
            ))}
            {bi === TAG.branch && name && <NameTag name={name} from={tagFrom} />}
            {SLOTS.map((s, i) =>
              s.branch !== bi ? null : (
                <button
                  key={i}
                  ref={(el) => (baoRefs.current[i] = el)}
                  type="button"
                  disabled={picked === i}
                  data-picked={picked === i || undefined}
                  aria-label={`Hái bao lộc màu ${themes[kinds[i]].name}`}
                  onClick={() => (drag.current?.done ? (drag.current = null) : pick(i))}
                  onPointerDown={onPointerDown}
                  onPointerMove={(e) => onPointerMove(e, i)}
                  className={`bao group pointer-events-auto absolute flex -translate-x-1/2 flex-col items-center focus-visible:outline-none ${s.phone ? '' : 'max-md:hidden'}`}
                  style={{ left: px(s.x), top: py(s.y), width: `${BAO_W}%`, height: py(s.str + BAO_H), animationDuration: `${2.6 + (i % 4) * 0.35}s`, animationDelay: `${-i * 0.7}s` }}
                >
                  <span className="bao-string w-px flex-1 bg-[#e0293f]" />
                  <img
                    src={urls[kinds[i]]}
                    alt=""
                    draggable="false"
                    className="bao-env aspect-[1/2] w-full rounded-[2px] shadow-[0_6px_12px_rgb(0_0_0/0.45)] group-focus-visible:outline-3 group-focus-visible:outline-offset-4 group-focus-visible:outline-nhu"
                    style={kinds[i] === selected ? { filter: `drop-shadow(0 0 0.9cqw ${themes[selected].petal})` } : undefined}
                  />
                </button>
              ),
            )}
          </div>
        ))}
      </div>
      {!reducedMotion &&
        PETALS.map((p, i) => (
          <span
            key={i}
            aria-hidden="true"
            className="splash-petal pointer-events-none absolute top-[10%] size-[1cqw] rounded-[50%_0] bg-[#ffd23f] opacity-80"
            style={{ left: `${p.left}%`, animationDuration: `${p.dur}s`, animationDelay: `${p.delay}s`, '--drift': p.drift }}
          />
        ))}
    </div>
  )
})

export default Mai
