import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Section from '../components/Section.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import Photo from '../components/gallery/Photo.jsx'
import Lightbox from '../components/gallery/Lightbox.jsx'
import { GALLERY, QUOTES, TRACK } from '../data/gallery.js'
import IMAGES from '../data/gallery-images.json'
import { SECTIONS } from '../sections.js'
import { activeIndex, scrollForIndex, sizesFor, srcSet, wrap } from '../lib/gallery.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const PIN_QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'
const ORDER = String(SECTIONS.findIndex((s) => s.id === 'khoanh-khac')).padStart(2, '0')
const byId = Object.fromEntries(GALLERY.map((p, i) => [p.id, { item: p, index: i }]))
const authors = [...new Map(GALLERY.map((p) => [p.authorUrl, p.author])).entries()]
const pad = (n) => String(n).padStart(2, '0')
// Quãng cuộn = quãng trượt ngang × SCRUB (<1 là cuộn ít mà ảnh chạy nhanh hơn)
const SCRUB = 0.55

function Quote({ quote }) {
  return (
    <blockquote className="flex h-full flex-col justify-center rounded-2xl bg-son p-5 text-giay md:p-8 lg:motion-safe:h-[40vh] lg:motion-safe:w-88">
      {quote.lines.map((line) => (
        <p key={line} className="font-display text-lg leading-snug font-extrabold md:text-3xl">
          {line}
        </p>
      ))}
      <footer className="mt-4 font-mono text-[0.65rem] tracking-[0.2em] uppercase opacity-80">{quote.source}</footer>
    </blockquote>
  )
}

function Cell({ k, onOpen, onFocus }) {
  if (k === 'banh')
    return <div data-anchor="gallery-banh" aria-hidden="true" className="aspect-square w-full lg:motion-safe:w-[30vh]" />
  if (k.startsWith('q')) return <Quote quote={QUOTES[+k.slice(1)]} />
  const { item, index } = byId[k]
  return <Photo item={item} index={index} onOpen={onOpen} onFocus={onFocus} />
}

export default function Moments() {
  const [open, setOpen] = useState(null)
  const pinRef = useRef()
  const trackRef = useRef()
  const barRef = useRef()
  const countRef = useRef()
  const pinState = useRef(null)

  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        for (const item of GALLERY.slice(0, 2)) {
          const link = document.createElement('link')
          Object.assign(link, { rel: 'preload', as: 'image', type: 'image/avif' })
          link.setAttribute('imagesrcset', srcSet(item.id, 'avif', IMAGES[item.id].widths))
          link.setAttribute('imagesizes', sizesFor(item))
          document.head.append(link)
        }
      },
      { rootMargin: '600px' },
    )
    io.observe(pinRef.current)
    return () => io.disconnect()
  }, [])

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(PIN_QUERY, () => {
        const track = trackRef.current
        const photos = [...track.querySelectorAll('button[data-index]')]
        let centers = []
        const measure = () => {
          const left = track.getBoundingClientRect().left
          centers = photos.map((b) => {
            const r = b.closest('li').getBoundingClientRect()
            return r.left - left + r.width / 2
          })
        }
        const travel = () => Math.max(0, track.scrollWidth - window.innerWidth)
        const show = (progress) => {
          gsap.set(barRef.current, { scaleX: progress })
          countRef.current.textContent = pad(activeIndex(progress, centers, travel(), window.innerWidth) + 1)
        }
        const tween = gsap.to(track, {
          x: () => -travel(),
          ease: 'none',
          scrollTrigger: {
            trigger: pinRef.current,
            start: 'top top',
            end: () => `+=${travel() * SCRUB}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onRefresh: (self) => {
              measure()
              show(self.progress)
            },
            onUpdate: (self) => show(self.progress),
          },
        })
        track.querySelectorAll('img[data-parallax]').forEach((img) => {
          gsap.fromTo(
            img,
            { scale: 1.08 },
            {
              scale: 1,
              ease: 'none',
              scrollTrigger: { trigger: img.closest('li'), containerAnimation: tween, start: 'left right', end: 'center center', scrub: true },
            },
          )
        })
        pinState.current = { st: tween.scrollTrigger, centers: () => centers, travel }
        return () => {
          pinState.current = null
        }
      })
      return () => mm.revert()
    },
    { scope: pinRef },
  )

  const onFocus = (e) => {
    const pin = pinState.current
    pinRef.current.scrollLeft = 0
    if (!pin || !e.currentTarget.matches(':focus-visible')) return
    const i = +e.currentTarget.dataset.index
    const { start, end } = pin.st
    window.scrollTo({ top: scrollForIndex(i, pin.centers(), pin.travel(), window.innerWidth, start, end), behavior: 'instant' })
  }

  const close = () => {
    const i = open
    setOpen(null)
    requestAnimationFrame(() => pinRef.current?.querySelector(`button[data-index="${i}"]`)?.focus({ preventScroll: true }))
  }

  return (
    <Section
      id="khoanh-khac"
      showLabel={false}
      className="giay-noise px-4 pt-24 pb-28 md:px-16 md:pb-36 lg:motion-safe:px-0 lg:motion-safe:pt-0"
    >
      <div ref={pinRef} className="relative z-20 lg:motion-safe:h-svh lg:motion-safe:overflow-hidden">
        <SectionLabel index={ORDER} label={SECTIONS[+ORDER].label} className="lg:motion-safe:absolute lg:motion-safe:top-24 lg:motion-safe:left-16" />
        <div
          ref={trackRef}
          className="mt-14 lg:motion-safe:mt-0 lg:motion-safe:flex lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:items-center lg:motion-safe:gap-16 lg:motion-safe:px-16 lg:motion-safe:pt-32 lg:motion-safe:pb-24"
        >
          <div className="max-w-3xl lg:motion-safe:w-120 lg:motion-safe:shrink-0">
            <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight md:text-7xl">Tết là những việc nhỏ, làm cùng nhau.</h2>
            <div className="mt-8 flex items-center gap-5">
              <div data-anchor="gallery-banh-intro" aria-hidden="true" className="size-24 shrink-0 md:size-28" />
              <p className="max-w-xs text-lg leading-relaxed">
                Từ nồi bánh chưng đêm Ba Mươi tới chùm pháo hoa giao thừa, cuộn sang ngang để đi qua mười hai khoảnh khắc ấy.
              </p>
            </div>
          </div>
          <ol className="mt-14 grid grid-cols-2 items-start gap-x-4 gap-y-10 md:gap-x-8 lg:grid-cols-3 lg:motion-safe:mt-0 lg:motion-safe:flex lg:motion-safe:h-full lg:motion-safe:gap-12">
            {TRACK.map((k) => (
              <li
                key={k}
                aria-hidden={k === 'banh' || undefined}
                className="even:translate-y-12 lg:motion-safe:shrink-0 lg:motion-safe:odd:self-start lg:motion-safe:even:translate-y-0 lg:motion-safe:even:self-end"
              >
                <Cell k={k} onOpen={setOpen} onFocus={onFocus} />
              </li>
            ))}
          </ol>
        </div>
        <div aria-hidden="true" className="absolute right-16 bottom-10 left-16 hidden items-center gap-4 lg:motion-safe:flex">
          <span className="font-mono text-xs tracking-[0.2em]">
            <span ref={countRef}>01</span> / {pad(GALLERY.length)}
          </span>
          <span className="h-0.5 flex-1 bg-muc/15">
            <span ref={barRef} className="block h-full origin-left scale-x-0 bg-son" />
          </span>
        </div>
      </div>
      <p className="mt-24 text-xs leading-relaxed opacity-70 lg:motion-safe:mt-10 lg:motion-safe:px-16">
        Ảnh:{' '}
        {authors.map(([url, name], i) => (
          <span key={url}>
            {i > 0 && ', '}
            <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-son">
              {name}
            </a>
          </span>
        ))}{' '}
        / Pexels
      </p>
      <Lightbox photo={open === null ? null : GALLERY[open]} onClose={close} onStep={(d) => setOpen((i) => wrap(i + d, GALLERY.length))} />
    </Section>
  )
}
