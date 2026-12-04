import { useId, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Section from '../components/Section.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import { Lantern } from '../components/splash/Lantern.jsx'
import { CoupletScroll } from '../components/splash/CoupletScroll.jsx'
import { DaoTree, MaiTree } from '../components/splash/Tree.jsx'
import { FallingPetals } from '../components/splash/SplashScene.jsx'
import { fruitIconUrl } from '../components/mam/fruitIcons.js'
import { COUPLETS, FRUITS, HOTSPOTS, MAM, MAM_PHOTO, NGU_HANH } from '../data/mamNguQua.js'
import IMAGES from '../data/mam-images.json'
import { SECTIONS } from '../sections.js'
import { imgUrl, srcSet } from '../lib/gallery.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const ORDER = String(SECTIONS.findIndex((s) => s.id === 'mam-ngu-qua')).padStart(2, '0')
const LABEL = SECTIONS.find((s) => s.id === 'mam-ngu-qua').label
const IMG = IMAGES['mam-ngu-qua']
const SIZES = '(min-width: 1024px) 45vw, 100vw'
const GAP = 7
const parallax = window.matchMedia('(prefers-reduced-motion: no-preference) and (pointer: fine) and (min-width: 1024px)').matches
const depth = (px) => ({ transform: `translate3d(calc(var(--mx, 0) * ${px}px), calc(var(--my, 0) * ${px}px), 0)` })

function MamPicture({ className = '', style }) {
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet('mam-ngu-qua', 'avif', IMG.widths)} sizes={SIZES} />
      <source type="image/webp" srcSet={srcSet('mam-ngu-qua', 'webp', IMG.widths)} sizes={SIZES} />
      <img
        src={imgUrl('mam-ngu-qua', 800, 'webp')}
        width={IMG.w}
        height={IMG.h}
        alt={style ? '' : MAM_PHOTO.alt}
        loading="lazy"
        decoding="async"
        className={`size-full object-cover ${className}`}
        style={style}
      />
    </picture>
  )
}

function Corner({ className }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={`absolute size-12 text-nhu ${className}`}>
      <path d="M4 44V14A10 10 0 0 1 14 4h30" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M10 44V18a8 8 0 0 1 8-8h26" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M14 22c0-5 3-8 8-8-1 4-3 7-8 8zM22 14c5 0 8 3 8 8-4-1-7-3-8-8z" fill="currentColor" />
      <circle cx="6" cy="6" r="3.5" fill="currentColor" />
    </svg>
  )
}

function Candle({ className = '' }) {
  const glow = useId()
  return (
    <svg viewBox="0 0 60 150" aria-hidden="true" className={className}>
      <defs>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="30" cy="26" r="26" fill={`url(#${glow})`} className="mam-lua" />
      <path d="M30 6c6 9 8 15 8 20a8 8 0 0 1-16 0c0-5 2-11 8-20z" fill="#ffb627" className="mam-lua" />
      <path d="M30 16c3 5 4 8 4 11a4 4 0 0 1-8 0c0-3 1-6 4-11z" fill="#fff4c2" className="mam-lua" />
      <path d="M30 34v6" stroke="#3a1a10" strokeWidth="2" />
      <rect x="20" y="40" width="20" height="62" rx="3" fill="#d7192f" />
      <rect x="23" y="44" width="4" height="54" rx="2" fill="#ff6b6b" opacity="0.5" />
      <path d="M12 104h36l-4 8H16z" fill="#e8b64c" />
      <path d="M26 112h8v22h-8z" fill="#c9962f" />
      <path d="M10 134h40l4 10H6z" fill="#e8b64c" />
    </svg>
  )
}

function Incense({ className = '' }) {
  return (
    <svg viewBox="0 0 120 200" aria-hidden="true" className={className}>
      {[
        [44, 'M44 150c-10-20 12-34 0-56s10-34 2-58', 0],
        [60, 'M60 150c12-22-10-36 2-58s-8-36 4-60', -2],
        [76, 'M76 150c-8-18 10-32-2-52s8-32 0-56', -4],
      ].map(([x, d, delay]) => (
        <g key={x}>
          <path d={d} fill="none" stroke="#fff4e0" strokeWidth="5" strokeLinecap="round" opacity="0.5" className="mam-khoi" style={{ animationDelay: `${delay}s` }} />
          <line x1={x} y1="150" x2={x} y2="186" stroke="#b5121b" strokeWidth="2.5" />
          <circle cx={x} cy="150" r="2.6" fill="#ff8a3d" />
        </g>
      ))}
      <path d="M30 184h60l-6 14H36z" fill="#e8b64c" />
    </svg>
  )
}

function LanternCluster({ className = '', flip = false, style }) {
  const order = flip ? 'flex-row-reverse' : ''
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute top-0 ${className}`} style={style}>
      <div data-lantern className={`flex items-start gap-2 ${order}`}>
        {[
          ['w-[clamp(40px,3.6vw,64px)]', '-top-2', 0],
          ['w-[clamp(30px,2.6vw,46px)]', 'top-8', -0.9],
          ['w-[clamp(24px,2vw,38px)]', '-top-6', -1.7],
        ].map(([w, top, delay]) => (
          <div key={delay} className={`relative ${w} ${top}`}>
            <div className="absolute inset-x-[-40%] top-[30%] aspect-square rounded-full bg-[radial-gradient(circle,rgb(255_120_60/0.45),transparent_65%)]" />
            <Lantern className="relative w-full" delay={delay} />
          </div>
        ))}
      </div>
    </div>
  )
}

function Hotspot({ spot, index, active, onActivate }) {
  return (
    <button
      type="button"
      data-dot
      aria-label={`${spot.name}: ${spot.meaning}`}
      aria-pressed={active}
      onMouseEnter={() => onActivate(spot.id)}
      onFocus={() => onActivate(spot.id)}
      onClick={() => onActivate(spot.id)}
      className="group absolute z-10 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-giay"
      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
    >
      <span
        className="absolute size-7 animate-ping rounded-full bg-nhu/60 motion-reduce:animate-none"
        style={{ animationDuration: '2.2s', animationDelay: `${index * 0.3}s` }}
      />
      <span className="relative size-5 rounded-full border-2 border-giay bg-nhu shadow-[0_0_0_4px_rgb(122_15_20/0.55),0_0_18px_rgb(255_200_90/0.9)] transition-transform group-aria-pressed:scale-125" />
    </button>
  )
}

function SideCard({ spot, active, onActivate }) {
  const left = spot.side === 'left'
  return (
    <div
      data-dot
      onMouseEnter={() => onActivate(spot.id)}
      className={`absolute hidden w-[clamp(11rem,15vw,14rem)] -translate-y-1/2 rounded-2xl border px-4 py-3 transition-[background-color,border-color,box-shadow,color] duration-300 lg:block ${left ? 'text-right' : ''} ${active ? 'border-nhu bg-giay text-muc shadow-[0_0_30px_rgb(232_182_76/0.55)]' : 'border-nhu/50 bg-[#5a0c10]/80 text-giay'}`}
      style={{ top: `${spot.cardY}%`, [left ? 'right' : 'left']: `${100 + GAP}%` }}
    >
      <p className={`font-display text-lg leading-tight font-extrabold ${active ? 'text-son' : 'text-mai'}`}>{spot.name}</p>
      <p className="mt-1 text-sm leading-snug">{spot.meaning}</p>
    </div>
  )
}

function InfoCard({ title, icon, children }) {
  return (
    <article data-reveal className="relative flex flex-col rounded-3xl border-2 border-nhu bg-giay p-6 text-muc shadow-[0_24px_50px_-24px_rgb(0_0_0/0.7)] md:p-7">
      <div aria-hidden="true" className="pointer-events-none absolute inset-1.5 rounded-[1.25rem] border border-nhu/60" />
      <div className="relative flex items-center gap-3">
        <img src={fruitIconUrl(icon)} alt="" className="size-11 shrink-0" />
        <h3 className="font-display text-2xl leading-tight font-extrabold text-son">{title}</h3>
      </div>
      <div className="relative mt-4 flex flex-1 flex-col">{children}</div>
    </article>
  )
}

function RegionList({ ids }) {
  return (
    <ul className="grid gap-2.5">
      {ids.map((id) => (
        <li key={id} className="flex items-start gap-3">
          <img src={fruitIconUrl(id)} alt="" className="size-8 shrink-0" />
          <p className="text-[0.95rem] leading-snug">
            <strong className="font-display">{FRUITS[id].name}:</strong> {FRUITS[id].meaning}
          </p>
        </li>
      ))}
    </ul>
  )
}

export default function MamNguQua() {
  const root = useRef()
  const [active, setActive] = useState(null)
  const current = HOTSPOTS.find((s) => s.id === active)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      ScrollTrigger.create({ trigger: root.current, onLeave: () => setActive(null), onLeaveBack: () => setActive(null) })
      const mm = gsap.matchMedia()
      mm.add({ full: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
        const stage = { trigger: q('[data-frame]')[0], start: 'top 80%', once: true }
        if (!conditions.full) {
          gsap.from(q('[data-frame], [data-couplet], [data-lantern], [data-dot]'), { autoAlpha: 0, duration: 0.6, scrollTrigger: stage })
        } else {
          const tl = gsap.timeline({ scrollTrigger: stage })
          tl.fromTo(
            q('[data-frame]'),
            { clipPath: 'circle(0% at 50% 50%)' },
            { clipPath: 'circle(75% at 50% 50%)', duration: 1.1, ease: 'power3.inOut', clearProps: 'clipPath' },
          )
            .from(q('[data-couplet="left"]'), { xPercent: -160, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }, 0.2)
            .from(q('[data-couplet="right"]'), { xPercent: 160, autoAlpha: 0, duration: 0.8, ease: 'power3.out' }, 0.2)
            .from(q('[data-lantern]'), { y: -160, autoAlpha: 0, duration: 1, ease: 'bounce.out', stagger: 0.1 }, 0.1)
            .from(q('[data-dot]'), { scale: 0, autoAlpha: 0, duration: 0.4, ease: 'back.out(2)', stagger: 0.12 }, 0.9)
        }
        ScrollTrigger.batch(q('[data-reveal]'), {
          start: 'top 90%',
          once: true,
          onEnter: (batch) => gsap.fromTo(batch, { autoAlpha: 0, y: conditions.full ? 24 : 0 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.1 }),
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  const onPointerMove = (e) => {
    if (!parallax) return
    root.current.style.setProperty('--mx', ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3))
    root.current.style.setProperty('--my', ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3))
  }

  return (
    <Section id="mam-ngu-qua" showLabel={false} className="overflow-hidden px-4 pt-24 pb-32 md:px-10 md:pt-28 md:pb-40">
      <div ref={root} onPointerMove={onPointerMove} onKeyDown={(e) => e.key === 'Escape' && setActive(null)}>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute top-0 left-1/2 h-[min(150vw,1500px)] w-[150vw] -translate-x-1/2 bg-[radial-gradient(closest-side,#8a141a,#7a0f14_45%,#4a0a0d)]" />
          <div className="mam-hoa-van absolute inset-0 opacity-[0.08]" />
          <div className="mam-giay absolute inset-0 opacity-[0.06] mix-blend-overlay" />
          <p className="mam-chu-nen absolute top-[min(30vw,24rem)] left-1/2 -translate-x-1/2 font-display text-[24vw] leading-none font-extrabold tracking-tight whitespace-nowrap opacity-[0.12] lg:top-[16rem] lg:text-[20vw]">
            NGŨ QUẢ
          </p>
        </div>

        <div aria-hidden="true" className="mam-layer pointer-events-none absolute inset-x-0 top-0 h-[60vh]" style={depth(22)}>
          <DaoTree className="absolute -top-[2vh] -left-[6vw] max-h-[22svh] w-[32vw] -scale-y-100 md:max-h-[44vh] md:w-[26vw] lg:-left-[3vw] lg:max-h-[56vh] lg:w-[22vw]" />
          <MaiTree className="absolute -top-[2vh] -right-[6vw] max-h-[22svh] w-[32vw] -scale-y-100 md:max-h-[44vh] md:w-[26vw] lg:-right-[3vw] lg:max-h-[56vh] lg:w-[22vw]" />
          <div className="motion-reduce:hidden">
            <FallingPetals />
          </div>
        </div>

        <LanternCluster className="mam-layer left-[9vw] hidden md:block" style={depth(16)} />
        <LanternCluster className="mam-layer right-[9vw] hidden md:block" flip style={depth(16)} />
        <div aria-hidden="true" className="pointer-events-none absolute top-0 left-[30vw] w-8 md:hidden" data-lantern>
          <Lantern className="w-full" />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute top-0 right-[30vw] w-8 md:hidden" data-lantern>
          <Lantern className="w-full" delay={-1.3} />
        </div>

        <div className="relative z-20 text-center">
          <SectionLabel index={ORDER} label={LABEL} />
          <h2 className="mt-4 font-display text-5xl leading-[0.95] font-extrabold tracking-tight text-mai md:text-7xl">Năm quả, năm lời chúc.</h2>
          <p className="mx-auto mt-5 flex w-fit flex-col rounded-2xl border border-nhu/70 bg-[#b5121b] px-5 py-2 font-script text-xl leading-snug text-mai sm:flex-row sm:gap-3 sm:rounded-full md:text-2xl xl:hidden">
            <span className="whitespace-nowrap">{COUPLETS[0]}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="whitespace-nowrap">{COUPLETS[1]}</span>
          </p>
        </div>

        <div aria-hidden="true" className="pointer-events-none absolute top-[13rem] right-0 left-0 z-10 hidden xl:block">
          <div data-couplet="left" className="absolute left-[2vw]">
            <CoupletScroll text={COUPLETS[0]} />
          </div>
          <div data-couplet="right" className="absolute right-[2vw]">
            <CoupletScroll text={COUPLETS[1]} />
          </div>
        </div>

        <figure className="relative z-20 mx-auto mt-10 w-full max-w-[46rem] md:mt-12 lg:w-[45vw]">
          <div className="mam-layer relative" style={depth(8)}>
            <div aria-hidden="true" className="absolute -inset-[18%] rounded-full bg-[radial-gradient(closest-side,rgb(255_190_90/0.5),rgb(255_120_40/0.15)_60%,transparent)]" />
            <div data-frame className="relative rounded-[2.75rem] border-2 border-nhu bg-[#5a0c10] p-2.5 shadow-[0_50px_90px_-30px_rgb(0_0_0/0.85),0_0_0_6px_rgb(74_10_13/0.6)]">
              <Corner className="-top-3 -left-3" />
              <Corner className="-top-3 -right-3 -scale-x-100" />
              <Corner className="-bottom-3 -left-3 -scale-y-100" />
              <Corner className="-right-3 -bottom-3 -scale-100" />
              <div
                className="relative aspect-square overflow-hidden rounded-[2.2rem] border-2 border-nhu/80 bg-cover bg-center"
                style={{ backgroundImage: `url(${IMG.lqip})` }}
              >
                <MamPicture />
                {current && (
                  <div aria-hidden="true" className="absolute inset-0" style={{ clipPath: `circle(13% at ${current.x}% ${current.y}%)` }}>
                    <MamPicture style={{ transform: 'scale(1.3)', transformOrigin: `${current.x}% ${current.y}%` }} />
                  </div>
                )}
                {current && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute size-[26%] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-giay/90 shadow-[0_0_24px_rgb(255_210_120/0.8)]"
                    style={{ left: `${current.x}%`, top: `${current.y}%` }}
                  />
                )}
              </div>
              <div className="absolute inset-[14px]" onPointerLeave={(e) => e.pointerType === 'mouse' && setActive(null)}>
                <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 hidden size-full overflow-visible lg:block">
                  {HOTSPOTS.map((s) => (
                    <polyline
                      key={s.id}
                      points={`${s.x},${s.y} ${s.side === 'left' ? -GAP / 2 : 100 + GAP / 2},${s.cardY} ${s.side === 'left' ? -GAP : 100 + GAP},${s.cardY}`}
                      fill="none"
                      stroke="#e8b64c"
                      strokeWidth={active === s.id ? 2 : 1}
                      strokeOpacity={active === s.id ? 1 : 0.65}
                      vectorEffect="non-scaling-stroke"
                    />
                  ))}
                </svg>
                {HOTSPOTS.map((s, i) => (
                  <Hotspot key={s.id} spot={s} index={i} active={active === s.id} onActivate={setActive} />
                ))}
                {HOTSPOTS.map((s) => (
                  <SideCard key={s.id} spot={s} active={active === s.id} onActivate={setActive} />
                ))}
              </div>
            </div>
            <Candle className="absolute -bottom-14 left-[6%] w-10 md:-bottom-20 md:w-14" />
            <Candle className="absolute right-[6%] -bottom-14 w-10 md:-bottom-20 md:w-14" />
            <Incense className="pointer-events-none absolute -bottom-8 left-1/2 w-20 -translate-x-1/2 md:w-28" />
          </div>
          <figcaption className="mt-16 text-center md:mt-24 text-sm opacity-80">
            Ảnh: {MAM_PHOTO.author} /{' '}
            <a href={MAM_PHOTO.fileUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-mai">
              Wikimedia Commons
            </a>{' '}
            ({MAM_PHOTO.license})
          </figcaption>
        </figure>

        <div
          role="status"
          aria-live="polite"
          className={`fixed inset-x-3 bottom-3 z-50 rounded-3xl border-2 border-nhu bg-giay p-5 text-muc shadow-[0_-10px_40px_rgb(0_0_0/0.45)] transition-[translate,opacity] duration-300 lg:hidden ${current ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-[120%] opacity-0'}`}
        >
          {current && (
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <p className="font-display text-2xl leading-tight font-extrabold text-son">{current.name}</p>
                <p className="mt-1 leading-snug">{current.meaning}</p>
              </div>
              <button
                type="button"
                onClick={() => setActive(null)}
                aria-label="Đóng chú thích"
                className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-muc text-xl font-bold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-son"
              >
                ×
              </button>
            </div>
          )}
        </div>

        <div className="relative z-20 mx-auto mt-16 grid max-w-6xl gap-6 md:mt-20 lg:grid-cols-3">
          <InfoCard title="Ý nghĩa" icon="buoi">
            <p className="leading-relaxed">
              Mâm ngũ quả là lời cầu cho năm mới đủ đầy. Năm loại quả ứng với ngũ hành Kim, Mộc, Thủy, Hỏa, Thổ, mang năm màu trắng, xanh, đen, đỏ, vàng.
            </p>
            <ul className="mt-auto flex justify-between gap-2 pt-6">
              {NGU_HANH.map(([name, color]) => (
                <li key={name} className="flex flex-col items-center gap-1.5 text-sm font-bold">
                  <span className="size-9 rounded-full border-2 border-nhu shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)]" style={{ backgroundColor: color }} />
                  {name}
                </li>
              ))}
            </ul>
          </InfoCard>
          <InfoCard title="Miền Bắc" icon="phat-thu">
            <RegionList ids={MAM.bac} />
          </InfoCard>
          <InfoCard title="Miền Nam" icon="mang-cau">
            <p className="mb-3 font-script text-2xl leading-tight text-son">“cầu sung vừa đủ xài”</p>
            <RegionList ids={MAM.nam} />
            <p className="mt-4 text-sm leading-snug opacity-75">Theo quan niệm dân gian, nhiều nhà miền Nam tránh chuối vì đọc gần chữ “chúi”.</p>
          </InfoCard>
        </div>
      </div>
    </Section>
  )
}
