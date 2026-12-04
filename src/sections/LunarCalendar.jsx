import { useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Section from '../components/Section.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import { CaChep } from '../components/lich/LichIcons.jsx'
import { LICH_TET } from '../data/lichTet.js'
import IMAGES from '../data/lich-images.json'
import { SECTIONS } from '../sections.js'
import { imgUrl, scrollForIndex, srcSet } from '../lib/gallery.js'
import { todayPosition, upcomingIndex, vnDateKey } from '../lib/lichTet.js'
import { scrollToY } from '../lib/scroll.js'
import { hasWebGL } from '../lib/device.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const PIN_QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'
const webgl = hasWebGL()
const ORDER = String(SECTIONS.findIndex((s) => s.id === 'lich-tet')).padStart(2, '0')
const PHOTO_SIZES = '(min-width: 1024px) 16rem, calc(100vw - 7rem)'

function MilestonePhoto({ id, photo }) {
  const key = `lich-${id}`
  const img = IMAGES[key]
  return (
    <figure>
      <div
        className="aspect-[4/5] overflow-hidden rounded-2xl border-2 border-muc bg-cover bg-center lg:motion-safe:aspect-auto lg:motion-safe:h-[min(18rem,26svh)]"
        style={{ backgroundImage: `url(${img.lqip})` }}
      >
        <picture>
          <source type="image/avif" srcSet={srcSet(key, 'avif', img.widths)} sizes={PHOTO_SIZES} />
          <source type="image/webp" srcSet={srcSet(key, 'webp', img.widths)} sizes={PHOTO_SIZES} />
          <img
            src={imgUrl(key, 640, 'webp')}
            width={img.w}
            height={img.h}
            alt={photo.alt}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
            style={{ objectPosition: photo.position }}
          />
        </picture>
      </div>
      <figcaption className="mt-2 font-mono text-[0.65rem] tracking-wide text-muc/70">
        Ảnh:{' '}
        <a href={photo.pexelsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-son">
          {photo.author}
        </a>{' '}
        / Pexels
      </figcaption>
    </figure>
  )
}

function shortDate(key) {
  const [, m, d] = key.split('-')
  return `${+d}/${+m}`
}

function TodayMarker({ label }) {
  return (
    <li aria-label={`Hôm nay, ${label}`} className="-ml-[0.7rem] flex items-center gap-3 lg:motion-safe:-mt-[0.7rem] lg:motion-safe:ml-0 lg:motion-safe:shrink-0 lg:motion-safe:flex-col lg:motion-safe:items-start">
      <span className="relative flex size-5 shrink-0">
        <span className="absolute inset-0 rounded-full bg-mai motion-safe:animate-ping" />
        <span className="relative size-5 rounded-full border-2 border-muc bg-mai" />
      </span>
      <span className="rounded-full bg-mai px-3 py-1 font-mono text-xs font-medium tracking-[0.2em] whitespace-nowrap text-muc">
        HÔM NAY · {label}
      </span>
    </li>
  )
}

function Milestone({ m, index, state }) {
  const isCarp = m.art === 'ca-chep'
  const carp = isCarp && webgl
  return (
    <li
      data-milestone={m.id}
      className={`relative pl-8 lg:motion-safe:flex lg:motion-safe:w-[19rem] lg:motion-safe:shrink-0 lg:motion-safe:flex-col lg:motion-safe:pt-8 lg:motion-safe:pl-0 ${state === 'past' ? 'opacity-60' : ''}`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-8 -left-[0.7rem] size-5 rounded-full border-2 border-giay lg:motion-safe:-top-[0.7rem] lg:motion-safe:left-8 ${state === 'next' ? 'bg-nhu' : 'bg-theme'}`}
      />
      <div
        className="lich-du relative lg:motion-safe:flex lg:motion-safe:flex-1 lg:motion-safe:flex-col"
        style={{ animationDelay: `${-index * 1.3}s` }}
      >
        <span
          aria-hidden="true"
          className="absolute top-[2.55rem] -left-8 h-0.5 w-8 bg-nhu lg:motion-safe:-top-8 lg:motion-safe:left-[2.55rem] lg:motion-safe:h-8 lg:motion-safe:w-0.5"
        />
        <article
          className={`hard-shadow relative rounded-3xl bg-giay p-5 text-muc md:p-6 lg:motion-safe:max-h-[calc(100vh-140px)] lg:motion-safe:flex-1 ${state === 'next' ? 'border-4 border-nhu' : 'border-2 border-muc'} ${carp ? '[--hx:calc(100%-3.5rem)] [--hy:3.5rem] [mask-image:radial-gradient(circle_at_var(--hx)_var(--hy),transparent_2.6rem,#000_calc(2.6rem+1px))] md:[--hx:calc(100%-3.75rem)] md:[--hy:3.75rem]' : ''}`}
        >
          <span
            aria-hidden="true"
            className="absolute top-[2.2rem] left-1.5 size-3 rounded-full border-2 border-muc bg-theme lg:motion-safe:top-1.5 lg:motion-safe:left-[2.2rem]"
          />
          <MilestonePhoto id={m.id} photo={m.photo} />
          {isCarp && (
            <div className="absolute top-5 right-5 grid size-[4.5rem] place-items-center text-son md:top-6 md:right-6">
              {carp ? (
                <div data-anchor="lich-ca-chep" aria-hidden="true" className="size-full" />
              ) : (
                <span className="grid size-full place-items-center rounded-full border-2 border-muc bg-giay">
                  <CaChep />
                </span>
              )}
            </div>
          )}
          <div className="mt-4">
            {state === 'next' && (
              <p className="mb-2 inline-block rounded-full bg-son px-2.5 py-0.5 font-mono text-[0.65rem] font-medium tracking-[0.2em] text-giay">SẮP TỚI</p>
            )}
            <p className="font-display text-4xl leading-none font-extrabold tracking-tight md:text-5xl">{m.solar}</p>
            <p className="mt-2 font-mono text-[0.7rem] font-medium tracking-[0.08em] whitespace-nowrap text-son">{m.lunar}</p>
          </div>
          <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight">{m.title}</h3>
          <p className="mt-2 leading-relaxed">{m.custom}</p>
        </article>
      </div>
    </li>
  )
}

export default function LunarCalendar() {
  const [today] = useState(() => vnDateKey(Date.now()))
  const next = upcomingIndex(LICH_TET, today)
  const marker = Math.ceil(todayPosition(LICH_TET, today))
  const target = next === -1 ? LICH_TET.length - 1 : next
  const sectionRef = useRef()
  const pinRef = useRef()
  const trackRef = useRef()
  const barRef = useRef()
  const pinState = useRef(null)

  const stateOf = (m) => {
    if (next !== -1 && m.date === LICH_TET[next].date) return 'next'
    return m.date < today ? 'past' : 'future'
  }

  const goTo = (i) => {
    const card = pinRef.current.querySelector(`[data-milestone="${LICH_TET[i].id}"]`)
    const pin = pinState.current
    if (pin) {
      const { start, end } = pin.st
      scrollToY(scrollForIndex(0, [pin.center(card)], pin.travel(), window.innerWidth, start, end))
      return
    }
    const r = card.getBoundingClientRect()
    scrollToY(window.scrollY + r.top - window.innerHeight * 0.25)
  }

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: pinRef.current,
        start: 'top 40%',
        once: true,
        onEnter: () => next > 0 && requestAnimationFrame(() => goTo(next)),
      })
      const mm = gsap.matchMedia()
      mm.add(PIN_QUERY, () => {
        const track = trackRef.current
        const section = document.getElementById('lich-tet')
        const night = track.querySelector('[data-milestone="giao-thua"]')
        const travel = () => Math.max(0, track.scrollWidth - window.innerWidth)
        const tween = gsap.to(track, {
          x: () => -travel(),
          ease: 'none',
          scrollTrigger: {
            trigger: pinRef.current,
            start: 'top top',
            end: () => `+=${travel()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              gsap.set(barRef.current, { scaleX: self.progress })
              const r = night.getBoundingClientRect()
              section.classList.toggle('lich-dem', self.isActive && Math.abs(r.left + r.width / 2 - window.innerWidth / 2) < r.width * 0.6)
            },
            onLeave: () => section.classList.remove('lich-dem'),
            onLeaveBack: () => section.classList.remove('lich-dem'),
          },
        })
        const center = (el) => {
          const r = el.getBoundingClientRect()
          return r.left - track.getBoundingClientRect().left + r.width / 2
        }
        pinState.current = { st: tween.scrollTrigger, travel, center }
        return () => {
          section.classList.remove('lich-dem')
          pinState.current = null
        }
      })
      return () => mm.revert()
    },
    { scope: sectionRef },
  )

  const items = LICH_TET.map((m, i) => <Milestone key={m.id} m={m} index={i} state={stateOf(m)} />)
  items.splice(marker, 0, <TodayMarker key="today" label={shortDate(today)} />)

  return (
    <Section id="lich-tet" showLabel={false} className="px-4 pt-24 pb-28 md:px-16 md:pb-36 lg:motion-safe:px-0 lg:motion-safe:pt-0">
      <div ref={sectionRef}>
        <div ref={pinRef} className="relative z-20 lg:motion-safe:h-svh lg:motion-safe:overflow-hidden">
          <SectionLabel index={ORDER} label={SECTIONS[+ORDER].label} className="lg:motion-safe:absolute lg:motion-safe:top-14 lg:motion-safe:left-16" />
          <div
            ref={trackRef}
            className="mt-14 lg:motion-safe:mt-0 lg:motion-safe:flex lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:items-start lg:motion-safe:gap-20 lg:motion-safe:px-16 lg:motion-safe:pt-28 lg:motion-safe:pb-[4.5rem]"
          >
            <div className="max-w-xl lg:motion-safe:w-[28rem] lg:motion-safe:shrink-0 lg:motion-safe:self-center">
              <h2 className="font-display text-5xl leading-[0.95] font-extrabold tracking-tight md:text-7xl">Tết có lịch, vui có hẹn.</h2>
              <p className="mt-6 max-w-sm text-lg leading-relaxed">
                Tám cái hẹn từ ngày đưa ông Táo tới Rằm tháng Giêng. Ngày âm tính theo lịch Việt Nam năm Đinh Mùi.
              </p>
              <button
                type="button"
                onClick={() => goTo(target)}
                className="hard-shadow mt-8 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-muc bg-mai px-5 font-display text-lg font-bold text-muc focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-nhu"
              >
                Tới hôm nay <span aria-hidden="true">→</span>
              </button>
            </div>
            <ol className="relative mt-14 grid gap-10 border-l-2 border-dashed border-giay/50 lg:motion-safe:mt-0 lg:motion-safe:flex lg:motion-safe:h-full lg:motion-safe:items-stretch lg:motion-safe:gap-14 lg:motion-safe:border-t-2 lg:motion-safe:border-l-0">
              {items}
            </ol>
          </div>
          <div aria-hidden="true" className="absolute right-16 bottom-8 left-16 -z-10 hidden lg:motion-safe:block">
            <span className="block h-0.5 bg-giay/20">
              <span ref={barRef} className="block h-full origin-left scale-x-0 bg-nhu" />
            </span>
          </div>
        </div>
      </div>
    </Section>
  )
}
