import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import Section from '../components/Section.jsx'
import { XUA_NAY, imageId } from '../data/xuaNay.js'
import IMAGES from '../data/xua-nay-images.json'
import { imgUrl, srcSet } from '../lib/gallery.js'
import { posFromKey, posFromPointer } from '../lib/compare.js'

// Khung 4:5 cao 70vh trên desktop (rộng 56vh), full-width trên mobile
const SIZES = '(min-width: 1024px) 56vh, 100vw'
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Img({ id, alt, className = '' }) {
  const img = IMAGES[id]
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(id, 'avif', img.widths)} sizes={SIZES} />
      <source type="image/webp" srcSet={srcSet(id, 'webp', img.widths)} sizes={SIZES} />
      <img
        src={imgUrl(id, img.widths[0], 'webp')}
        width={img.w}
        height={img.h}
        alt={alt}
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`absolute inset-0 size-full bg-cover object-cover ${className}`}
        style={{ backgroundImage: `url(${img.lqip})` }}
      />
    </picture>
  )
}

function Compare({ pair }) {
  const [pos, setPos] = useState(50)
  const frameRef = useRef()
  const touched = useRef(false)

  // Gợi ý kéo: khi khung vào giữa màn hình, tay nắm lướt 50 → 20 → 80 → 50 một lần
  useEffect(() => {
    if (reducedMotion()) return
    let tl
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        if (touched.current) return
        const p = { v: 50 }
        tl = gsap
          .timeline({
            delay: 0.3,
            onUpdate: () => !touched.current && setPos(p.v),
          })
          .to(p, { v: 20, duration: 0.6, ease: 'power2.inOut' })
          .to(p, { v: 80, duration: 0.9, ease: 'power2.inOut' })
          .to(p, { v: 50, duration: 0.6, ease: 'power2.inOut' })
      },
      { rootMargin: '-35% 0px -35% 0px' },
    )
    io.observe(frameRef.current)
    return () => {
      io.disconnect()
      tl?.kill()
    }
  }, [])

  const grab = () => {
    touched.current = true
  }
  const onPointerDown = (e) => {
    grab()
    e.currentTarget.setPointerCapture(e.pointerId)
    setPos(posFromPointer(e.clientX, e.currentTarget.getBoundingClientRect()))
  }
  const onPointerMove = (e) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) setPos(posFromPointer(e.clientX, e.currentTarget.getBoundingClientRect()))
  }
  const onKeyDown = (e) => {
    const next = posFromKey(pos, e.key)
    if (next === null) return
    e.preventDefault()
    grab()
    setPos(next)
  }

  return (
    <div className="relative w-full drop-shadow-[0_12px_22px_rgb(43_29_20/0.28)] lg:w-auto">
      <div className="tem-buu-thiep">
        <div
          ref={frameRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          className="relative aspect-4/5 w-full cursor-ew-resize touch-pan-y overflow-hidden bg-[#2B1D14] select-none lg:h-[70vh] lg:w-auto"
        >
          <Img id={imageId(pair, 'nay')} alt={pair.nay.alt} />
          <span className="absolute top-3 right-3 bg-black/60 px-2 py-1 font-mono text-[0.7rem] tracking-[0.2em] text-white">NAY</span>
          <div className="xua-layer absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <Img id={imageId(pair, 'xua')} alt={pair.xua.alt} />
            <span className="absolute top-3 left-3 bg-black/60 px-2 py-1 font-mono text-[0.7rem] tracking-[0.2em] text-white">1915</span>
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-nhu" style={{ left: `${pos}%` }} />
          <button
            type="button"
            role="slider"
            aria-label={`So sánh ${pair.title.toLowerCase()} năm 1915 và hôm nay`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(pos)}
            aria-valuetext={`${Math.round(pos)}% ảnh xưa`}
            aria-orientation="horizontal"
            onKeyDown={onKeyDown}
            className="absolute top-1/2 grid size-12 -translate-1/2 cursor-ew-resize place-items-center rounded-full border-2 border-white/80 bg-[radial-gradient(circle_at_35%_30%,#fbe3a1,#e8b64c_55%,#a9781f)] text-[#2B1D14] shadow-[0_6px_18px_-4px_rgba(0,0,0,0.6)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-son"
            style={{ left: `${pos}%` }}
          >
            <span aria-hidden="true" className="text-lg leading-none font-bold">
              ↔
            </span>
          </button>
        </div>
      </div>
      <span
        aria-hidden="true"
        className="absolute -right-1 -bottom-5 grid size-16 lg:-right-4 rotate-[-8deg] place-items-center rounded-sm border-[3px] border-double border-son font-display text-lg font-extrabold text-son opacity-85 mix-blend-multiply"
      >
        1915
      </span>
    </div>
  )
}

export default function XuaNay() {
  return (
    <Section id="tet-xua-nay" className="giay-noise overflow-x-clip px-4 pt-24 pb-28 text-ink md:px-16 md:pb-36">
      <div className="relative z-20 mt-10 max-w-3xl">
        <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight md:text-7xl">Một trăm năm, vẫn một chữ Tết.</h2>
        <p className="mt-6 max-w-xl text-lg leading-relaxed">
          Những tấm ảnh màu đầu tiên về Tết Hà Nội, chụp tháng 2 năm 1915, đặt cạnh Tết hôm nay.
        </p>
      </div>
      <ol className="relative z-20 mt-16 flex flex-col gap-24 lg:gap-32">
        {XUA_NAY.map((pair, i) => (
          <li key={pair.id} className={`flex flex-col gap-8 lg:items-end lg:gap-14 ${i % 2 ? 'lg:flex-row-reverse' : 'lg:flex-row'}`}>
            <Compare pair={pair} />
            <div className="max-w-sm lg:pb-6">
              <p className="font-display text-6xl leading-none font-extrabold text-son md:text-8xl">{pair.id}</p>
              <p className="mt-4 font-mono text-[0.7rem] font-medium tracking-[0.2em] uppercase">{pair.title}</p>
              <p className="mt-2 text-xl leading-snug">{pair.caption}</p>
              <p className="mt-4 text-xs leading-relaxed opacity-70">
                <a href={pair.xua.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-son">
                  Léon Busy, 1915
                </a>{' '}
                ·{' '}
                <a href={pair.nay.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-son">
                  {pair.nay.author} / Pexels
                </a>
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="relative z-20 mt-24 text-xs leading-relaxed opacity-70">
        Ảnh xưa: Léon Busy, 1915 / musée Albert-Kahn / Wikimedia Commons (CC0). Ảnh nay: GY, David Lund, Lylah To / Pexels.
      </p>
    </Section>
  )
}
