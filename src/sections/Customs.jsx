import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Section from '../components/Section.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import Lightbox from '../components/gallery/Lightbox.jsx'
import { Blossom } from '../components/splash/Blossom.jsx'
import { CUSTOMS } from '../data/customs.js'
import CUSTOM_IMAGES from '../data/customs-images.json'
import MAM_IMAGES from '../data/mam-images.json'
import { SECTIONS } from '../sections.js'
import { imgUrl, srcSet, wrap } from '../lib/gallery.js'
import { scrollToY } from '../lib/scroll.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const ORDER = String(SECTIONS.findIndex((s) => s.id === 'phong-tuc')).padStart(2, '0')
const IMAGES = { ...CUSTOM_IMAGES, ...MAM_IMAGES }
const imageId = (c) => c.photo.imageId ?? `phong-tuc-${c.id}`
const LAYOUT = ['banh-chung', 'li-xi', 'chuc-tet', 'xong-dat', 'mam-ngu-qua'].map((id) => CUSTOMS.findIndex((c) => c.id === id))
const CARD_CLASS = {
  'banh-chung': 'col-span-2 min-h-[26rem] md:h-[30rem]',
  'li-xi': 'min-h-[22rem] md:h-[30rem]',
}
const SIZES = {
  big: '(min-width: 1024px) 40vw, (min-width: 768px) 66vw, 100vw',
  small: '(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw',
}
const MARQUEE = CUSTOMS.map((c) => (c.id === 'banh-chung' ? 'BÁNH CHƯNG' : c.title.toUpperCase())).join(' · ') + ' · '
const authors = (key) => [...new Set(CUSTOMS.filter((c) => c.photo[key]).map((c) => c.photo.author))].join(', ')
const PEXELS_AUTHORS = authors('pexelsUrl')
const COMMONS_AUTHORS = authors('commonsUrl')

const MAI = [
  [62, 214, 0, 1.3],
  [118, 168, 30, 1.6],
  [124, 112, 10, 1.2],
  [168, 150, 50, 1.4],
  [208, 92, 20, 1.7],
  [262, 118, 70, 1.3],
  [222, 196, 40, 1.2],
  [286, 42, 15, 1.5],
]
const BUDS = [
  [96, 196, 40],
  [146, 92, -20],
  [244, 70, 30],
  [300, 120, 60],
  [196, 176, -30],
]

function MaiBranch({ className = '' }) {
  return (
    <svg viewBox="0 0 320 260" aria-hidden="true" className={className}>
      <g fill="none" stroke="#4a2c17" strokeLinecap="round">
        <path d="M-10 258 C 60 236 112 196 152 146 S 232 62 300 34" strokeWidth="8" />
        <path d="M88 212 C 108 178 104 146 124 108" strokeWidth="4" />
        <path d="M168 126 C 196 134 232 132 268 114" strokeWidth="4" />
        <path d="M150 150 C 176 166 204 176 224 200" strokeWidth="3.5" />
        <path d="M232 76 C 240 66 244 60 246 52" strokeWidth="3" />
      </g>
      {BUDS.map(([x, y, r]) => (
        <Blossom key={`b${x}`} x={x} y={y} rotate={r} scale={1.3} bud kind="mai" />
      ))}
      {MAI.map(([x, y, r, s]) => (
        <Blossom key={x} x={x} y={y} rotate={r} scale={s} kind="mai" />
      ))}
    </svg>
  )
}

function Credit({ photo }) {
  const [href, site] = photo.pexelsUrl ? [photo.pexelsUrl, 'Pexels'] : [photo.commonsUrl, 'Wikimedia Commons']
  return (
    <>
      Ảnh:{' '}
      <a href={photo.authorUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-mai">
        {photo.author}
      </a>{' '}
      /{' '}
      <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-mai">
        {site}
      </a>
    </>
  )
}

function Note({ tip, tilt, bottom }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute right-4 z-30 hidden w-[min(15rem,64%)] transition-opacity duration-300 md:block md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100 ${
        bottom ? 'bottom-4 w-[min(13rem,34%)]' : 'top-4'
      }`}
      style={{ rotate: `${tilt}deg` }}
    >
      <div className="relative bg-[#fff1a8] px-4 pt-5 pb-3 text-muc shadow-[0_10px_20px_-8px_rgba(0,0,0,0.6)] motion-safe:group-hover:animate-[note-lac_0.7s_ease-in-out]">
        <span className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-3 bg-[#e9d9b0]/90 shadow-sm" />
        <p className="font-mono text-[0.6rem] font-medium tracking-[0.2em] text-son uppercase">Mẹo vui</p>
        <p className="mt-1 font-script text-lg leading-snug">{tip}</p>
      </div>
    </div>
  )
}

function Card({ c, n, onOpen, onShowBanh }) {
  const big = c.id === 'banh-chung'
  const img = IMAGES[imageId(c)]
  return (
    <li data-custom={c.id} className={CARD_CLASS[c.id] ?? 'min-h-[22rem] md:h-[22rem]'}>
      <article
        className="group relative flex h-full flex-col justify-end overflow-hidden rounded-[20px] bg-muc bg-cover bg-center text-giay shadow-[0_18px_40px_-20px_rgba(0,0,0,0.7)] transition-transform duration-300 hover:-translate-y-1 has-[:focus-visible]:-translate-y-1"
        style={{ backgroundImage: `url(${img.lqip})` }}
      >
        <div className="absolute inset-0 transition-[scale] duration-[600ms] ease-out group-hover:scale-105">
          <picture>
            <source type="image/avif" srcSet={srcSet(imageId(c), 'avif', img.widths)} sizes={big ? SIZES.big : SIZES.small} />
            <source type="image/webp" srcSet={srcSet(imageId(c), 'webp', img.widths)} sizes={big ? SIZES.big : SIZES.small} />
            <img
              src={imgUrl(imageId(c), img.widths[0], 'webp')}
              width={img.w}
              height={img.h}
              alt={c.photo.alt}
              loading="lazy"
              decoding="async"
              data-parallax
              className="absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover"
              style={{ objectPosition: c.photo.position }}
            />
          </picture>
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/0" />
        <button
          type="button"
          data-open={c.id}
          onClick={onOpen}
          aria-label={`${c.title}: xem ảnh lớn và đầy đủ nội dung`}
          className="absolute inset-0 z-10 rounded-[20px] focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-mai"
        />
        <span className="absolute top-4 left-4 z-20 rounded-full bg-giay px-2.5 py-1 font-mono text-xs font-medium text-muc">{n}</span>
        <Note tip={c.tip} tilt={n % 2 ? 3 : -3} bottom={big} />
        <div className={`pointer-events-none relative z-20 p-4 [text-shadow:0_1px_12px_rgba(0,0,0,0.45)] md:p-5 ${big ? 'md:max-w-[34rem] md:p-7' : ''}`}>
          <h3 className={`font-display leading-none font-extrabold tracking-tight ${big ? 'text-4xl md:text-5xl' : 'text-2xl md:text-3xl'}`}>{c.title}</h3>
          <p className={`mt-2 leading-snug ${big ? 'md:text-lg' : 'text-sm md:text-base'}`}>{c.body}</p>
          {c.legend && <p className="mt-3 text-sm leading-relaxed text-giay/90">{c.legend}</p>}
          <p className="mt-3 border-t border-dashed border-giay/40 pt-2 text-sm md:hidden">
            <span className="font-mono text-[0.65rem] font-medium tracking-[0.2em] text-mai uppercase">Mẹo vui · </span>
            {c.tip}
          </p>
          {big && (
            <button
              type="button"
              onClick={onShowBanh}
              className="pointer-events-auto mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-giay bg-giay/10 px-4 font-mono text-xs font-medium tracking-[0.15em] uppercase backdrop-blur-sm hover:bg-giay hover:text-muc focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-mai"
            >
              Xem bánh chưng 3D <span aria-hidden="true">↺</span>
            </button>
          )}
        </div>
      </article>
    </li>
  )
}

export default function Customs() {
  const [open, setOpen] = useState(null)
  const root = useRef()
  const banhRef = useRef()

  useGSAP(
    () => {
      const items = gsap.utils.toArray('[data-custom], [data-reveal]', root.current)
      const mm = gsap.matchMedia()
      mm.add({ full: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' }, ({ conditions }) => {
        gsap.set(items, { autoAlpha: 0, y: conditions.full ? 24 : 0 })
        ScrollTrigger.batch(items, {
          start: 'top 92%',
          once: true,
          onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.08 }),
        })
        if (!conditions.full) return
        root.current.querySelectorAll('img[data-parallax]').forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -4 },
            { yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.closest('li'), start: 'top bottom', end: 'bottom top', scrub: true } },
          )
        })
      })
      return () => mm.revert()
    },
    { scope: root },
  )

  const showBanh = () => {
    const el = banhRef.current
    const r = el.getBoundingClientRect()
    if (r.top < 0 || r.bottom > window.innerHeight) scrollToY(window.scrollY + r.top - (window.innerHeight - r.height) / 2)
    el.focus({ preventScroll: true })
  }

  const close = () => {
    const id = CUSTOMS[open].id
    setOpen(null)
    requestAnimationFrame(() => root.current?.querySelector(`button[data-open="${id}"]`)?.focus({ preventScroll: true }))
  }

  const current = open === null ? null : CUSTOMS[open]

  return (
    <Section id="phong-tuc" showLabel={false} className="px-4 pt-24 pb-28 md:px-16 md:pt-28 md:pb-28">
      <div ref={root} className="relative z-20 grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="relative flex flex-col lg:sticky lg:top-24 lg:col-span-4 lg:h-[calc(100svh-8rem)] lg:max-h-[46rem] lg:self-start">
          <SectionLabel index={ORDER} label="PHONG TỤC" />
          <h2 className="mt-6 font-display text-5xl leading-[0.95] font-extrabold tracking-tight md:text-7xl lg:text-6xl xl:text-7xl">
            Năm phong tục, năm cái cớ để vui.
          </h2>
          <p className="mt-6 max-w-sm text-lg leading-relaxed">
            Tết không cần làm đủ mọi thứ. Giữ được năm việc này là đã thấy Tết về tới cửa.
          </p>
          <div className="relative mt-6 flex min-h-36 flex-1 md:min-h-44 items-end justify-end lg:mt-6">
            <MaiBranch className="pointer-events-none absolute bottom-0 -left-4 w-[17rem] md:-left-16 md:w-[22rem] lg:w-[min(24rem,calc(100%+4rem))]" />
            <div
              ref={banhRef}
              id="phong-tuc-banh"
              tabIndex={-1}
              aria-label="Bánh chưng 3D"
              className="relative mr-2 grid size-36 place-items-center rounded-full border-2 border-dashed border-giay/50 outline-none focus:border-solid focus:border-mai focus:ring-4 focus:ring-mai/40"
            >
              <div data-anchor="customs-banh" aria-hidden="true" className="size-full" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-8">
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {LAYOUT.map((i) => (
              <Card key={CUSTOMS[i].id} c={CUSTOMS[i]} n={String(i + 1).padStart(2, '0')} onOpen={() => setOpen(i)} onShowBanh={showBanh} />
            ))}
            <li data-reveal aria-hidden="true" className="col-span-2 overflow-hidden rounded-[20px] border border-giay/50 py-2.5 md:col-span-3">
              <div className="flex w-max motion-safe:animate-[marquee_32s_linear_infinite]">
                {[0, 1].map((k) => (
                  <span key={k} className="shrink-0 pr-[0.35em] font-mono text-sm font-medium tracking-[0.3em] whitespace-pre text-giay/90">
                    {MARQUEE.repeat(2)}
                  </span>
                ))}
              </div>
            </li>
          </ul>
          <p data-reveal className="mt-6 font-mono text-[0.7rem] tracking-wide text-giay/70">
            Ảnh: {PEXELS_AUTHORS} / Pexels · {COMMONS_AUTHORS} / Wikimedia Commons (CC0)
          </p>
        </div>
      </div>

      <Lightbox
        photo={current && { ...current.photo, id: imageId(current), title: current.title }}
        images={IMAGES}
        label={current?.title}
        onClose={close}
        onStep={(d) => setOpen((i) => wrap(i + d, CUSTOMS.length))}
      >
        {current && (
          <figcaption className="max-w-2xl text-center">
            <p className="font-mono text-xs font-medium tracking-[0.2em] text-mai uppercase">
              {String(open + 1).padStart(2, '0')} / {current.title}
            </p>
            <p className="mt-2 leading-snug">{current.body}</p>
            {current.legend && <p className="mt-2 text-sm leading-relaxed opacity-90">{current.legend}</p>}
            <p className="mt-3 text-sm">
              <span className="font-mono text-[0.65rem] font-medium tracking-[0.2em] text-mai uppercase">Mẹo vui · </span>
              <span className="font-script text-lg">{current.tip}</span>
            </p>
            <p className="mt-2 text-xs opacity-70">
              <Credit photo={current.photo} />
            </p>
          </figcaption>
        )}
      </Lightbox>
    </Section>
  )
}
