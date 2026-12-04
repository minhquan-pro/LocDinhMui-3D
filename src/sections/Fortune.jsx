import { useEffect, useRef, useState } from 'react'
import Section from '../components/Section.jsx'
import { QUE } from '../data/que.js'
import { useStore } from '../store.js'
import { hasWebGL } from '../lib/device.js'
import { createShakeDetector } from '../lib/shake.js'
import { renderQueImage, slugify } from '../lib/share.js'
import { keepInView } from '../lib/scroll.js'

const webgl = hasWebGL()
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const REVEAL_MS = reducedMotion ? 0 : 1300
const hasMotion = 'DeviceMotionEvent' in window && window.matchMedia('(pointer: coarse)').matches
const needsPermission = hasMotion && typeof window.DeviceMotionEvent.requestPermission === 'function'

function FlatTube({ shaking }) {
  return (
    <svg viewBox="0 0 120 200" aria-hidden="true" className={`h-full w-auto ${shaking ? 'que-rung' : ''}`}>
      {[40, 52, 64, 76].map((x, i) => (
        <g key={x} transform={`rotate(${(i - 1.5) * 4} ${x} 120)`}>
          <rect x={x - 3} y={20 + (i % 2) * 8} width="6" height="100" fill="#e9d3a3" stroke="#1a1a1a" strokeWidth="1.5" />
          <rect x={x - 3} y={20 + (i % 2) * 8} width="6" height="12" fill="#c8102e" />
        </g>
      ))}
      <path d="M26 70h68l-4 120H30z" fill="#c9a25e" stroke="#1a1a1a" strokeWidth="3" strokeLinejoin="round" />
      <path d="M28 100h64M29 150h62" stroke="#9c7536" strokeWidth="4" />
    </svg>
  )
}

function Seal() {
  return (
    <div
      aria-hidden="true"
      className="absolute right-5 bottom-5 grid size-20 -rotate-8 place-items-center rounded-md border-[3px] border-son p-1 text-center font-display text-sm leading-tight font-extrabold text-son uppercase opacity-90 mix-blend-multiply md:size-24 md:text-base"
    >
      Lộc
      <br />
      Đinh Mùi
    </div>
  )
}

function QueCard({ que }) {
  const rows = [
    ['Công việc', que.advice.congViec],
    ['Tình duyên', que.advice.tinhDuyen],
    ['Sức khỏe', que.advice.sucKhoe],
  ]
  return (
    <div className="drop-shadow-[0_18px_24px_rgb(0_0_0/0.45)]">
      <article key={que.id} className="giay-do relative px-6 pt-8 pb-28 text-muc motion-safe:animate-[que-pop_0.5s_cubic-bezier(0.2,0.8,0.2,1)] md:px-9 md:pt-10">
        <p className="font-mono text-xs font-medium tracking-[0.25em] text-son uppercase">
          Quẻ số {que.id} · {que.tier}
        </p>
        <h3 className="mt-3 font-script text-4xl leading-tight font-bold md:text-5xl">{que.name}</h3>
        <p className="mt-4 font-script text-2xl leading-snug md:text-[1.7rem]">
          {que.verse[0]}
          <br />
          {que.verse[1]}
        </p>
        <dl className="mt-6 grid gap-2 border-t-2 border-dashed border-muc/30 pt-5 text-[0.95rem] leading-snug">
          {rows.map(([label, text]) => (
            <div key={label} className="grid grid-cols-[6.5rem_1fr] gap-2">
              <dt className="font-mono text-xs font-medium tracking-[0.15em] text-son uppercase">{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 max-w-[70%] text-[0.95rem]">
          <span className="font-mono text-xs font-medium tracking-[0.15em] text-son uppercase">Vật may mắn · </span>
          {que.lucky}
        </p>
        <Seal />
      </article>
    </div>
  )
}

function useShakeToToss(sectionRef, toss) {
  const [allowed, setAllowed] = useState(hasMotion && !needsPermission)
  const tossRef = useRef(toss)
  tossRef.current = toss

  useEffect(() => {
    if (!allowed) return
    const detect = createShakeDetector()
    const onMotion = (e) => {
      if (detect(e.accelerationIncludingGravity, e.timeStamp)) tossRef.current()
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) window.addEventListener('devicemotion', onMotion)
      else window.removeEventListener('devicemotion', onMotion)
    })
    io.observe(sectionRef.current)
    return () => {
      io.disconnect()
      window.removeEventListener('devicemotion', onMotion)
    }
  }, [allowed, sectionRef])

  const ask = async () => {
    try {
      setAllowed((await window.DeviceMotionEvent.requestPermission()) === 'granted')
    } catch {
      setAllowed(false)
    }
  }

  return { allowed, ask, canAsk: needsPermission && !allowed }
}

function useQueImage(que) {
  const [image, setImage] = useState(null)
  useEffect(() => {
    setImage(null)
    if (!que) return
    let url = null
    let alive = true
    renderQueImage(que)
      .then((blob) => {
        url = URL.createObjectURL(blob)
        if (alive) setImage({ url })
      })
      .catch(() => alive && setImage({ error: true }))
    return () => {
      alive = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [que])
  return image
}

export default function Fortune() {
  const queId = useStore((s) => s.queId)
  const [phase, setPhase] = useState('idle')
  const sectionRef = useRef()
  const resultRef = useRef()
  const timer = useRef()

  const toss = () => {
    if (phase === 'shaking') return
    useStore.getState().shakeQue()
    setPhase('shaking')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setPhase('shown')
      if (!reducedMotion) navigator.vibrate?.(60)
      timer.current = setTimeout(() => keepInView(resultRef.current), reducedMotion ? 0 : 550)
    }, REVEAL_MS)
  }

  useEffect(() => () => clearTimeout(timer.current), [])
  const motion = useShakeToToss(sectionRef, toss)
  const que = phase === 'shown' && queId ? QUE[queId - 1] : null
  const image = useQueImage(que)

  return (
    <Section id="gieo-que" className="px-4 pt-40 pb-28 md:px-16 md:pb-36">
      <div ref={sectionRef} className="relative z-20 grid items-start gap-12 md:grid-cols-[1fr_1.25fr]">
        <div>
          <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight md:text-7xl">Gieo một quẻ, vui cả năm.</h2>
          <p className="mt-6 max-w-sm text-lg leading-relaxed">
            Bấm vào ống xăm{hasMotion || needsPermission ? ', hoặc lắc điện thoại' : ''}. Một thẻ quẻ sẽ bật ra cho riêng bạn.
          </p>
          <button
            type="button"
            onClick={toss}
            aria-label="Gieo quẻ"
            aria-busy={phase === 'shaking'}
            className="group relative mx-auto mt-10 flex h-72 w-full max-w-xs flex-col items-center justify-end rounded-3xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-nhu md:mx-0 md:h-80"
          >
            <div data-anchor="gieo-que-ong" aria-hidden="true" className="absolute inset-x-0 top-0 bottom-14 flex justify-center">
              {!webgl && <FlatTube shaking={phase === 'shaking'} />}
            </div>
            <span className="relative inline-flex min-h-11 items-center rounded-full border-2 border-giay px-5 font-display text-lg font-bold transition-colors group-hover:bg-giay group-hover:text-[#3b2314]">
              {phase === 'shaking' ? 'Đang gieo…' : phase === 'shown' ? 'Gieo quẻ khác' : 'Bấm để gieo'}
            </span>
          </button>
          {motion.canAsk && (
            <button
              type="button"
              onClick={motion.ask}
              className="mx-auto mt-4 flex min-h-11 items-center rounded-full bg-giay/15 px-5 text-sm font-bold md:mx-0"
            >
              Bật lắc điện thoại để gieo
            </button>
          )}
        </div>

        <div>
          <div ref={resultRef} role="status" aria-live="polite" className="grid min-h-[26rem] md:min-h-[36rem]">
            {que ? (
              <QueCard que={que} />
            ) : (
              <div className="grid place-items-center rounded-3xl border-2 border-dashed border-giay/40 p-8 text-center">
                <p className="max-w-xs font-script text-3xl leading-snug opacity-80">
                  {phase === 'shaking' ? 'Ống xăm đang lắc…' : 'Quẻ đầu năm của bạn sẽ hiện ở đây.'}
                </p>
              </div>
            )}
          </div>
          <div className="mt-6 flex min-h-12 flex-wrap gap-3">
            {que && (image?.url ? (
                <a
                  href={image.url}
                  download={`que-${que.id}-${slugify(que.name)}.png`}
                  className="press inline-flex min-h-12 items-center rounded-full border-2 border-muc bg-son px-6 font-bold text-giay focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-nhu"
                >
                  Tải quẻ về
                </a>
              ) : (
                <span className="inline-flex min-h-12 items-center rounded-full border-2 border-dashed border-giay/40 px-6 text-sm">
                  {image?.error ? 'Chưa tạo được ảnh, gieo lại thử nhé' : 'Đang tạo ảnh…'}
                </span>
            ))}
            {que && (
              <button
                type="button"
                onClick={toss}
                className="min-h-12 rounded-full border-2 border-giay px-6 font-bold focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-nhu"
              >
                Gieo lại
              </button>
            )}
          </div>
          <p className="mt-6 text-sm opacity-75">Quẻ chỉ để vui đầu năm.</p>
        </div>
      </div>
    </Section>
  )
}
