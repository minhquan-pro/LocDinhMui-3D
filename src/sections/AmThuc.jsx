import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import Section from '../components/Section.jsx'
import VietnamMap from '../components/amthuc/VietnamMap.jsx'
import DishIcon from '../components/amthuc/DishIcon.jsx'
import { AM_THUC, imageId } from '../data/amThuc.js'
import IMAGES from '../data/am-thuc-images.json'
import { imgUrl, srcSet } from '../lib/gallery.js'

const SIZES = '(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 100vw'
const TOUR = ['bac', 'trung', 'nam', 'bac']
const STEP_MS = 2000
const order = (id) => AM_THUC.findIndex((r) => r.id === id)

function Photo({ region, shown }) {
  const id = imageId(region)
  const img = IMAGES[id]
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(id, 'avif', img.widths)} sizes={SIZES} />
      <source type="image/webp" srcSet={srcSet(id, 'webp', img.widths)} sizes={SIZES} />
      <img
        src={imgUrl(id, img.widths[0], 'webp')}
        width={img.w}
        height={img.h}
        alt={shown ? region.photo.alt : ''}
        aria-hidden={!shown || undefined}
        loading="lazy"
        decoding="async"
        className={`absolute inset-0 size-full bg-cover object-cover transition-opacity duration-500 ${shown ? 'opacity-100' : 'opacity-0'}`}
        style={{ backgroundImage: `url(${img.lqip})` }}
      />
    </picture>
  )
}

export default function AmThuc() {
  const [active, setActive] = useState('bac')
  const [dir, setDir] = useState(1)
  const touched = useRef(false)
  const sectionRef = useRef()
  const tabsRef = useRef([])
  const reduce = useReducedMotion()
  const region = AM_THUC[order(active)]

  const select = (id, fromUser = true) => {
    if (fromUser) touched.current = true
    setActive((cur) => {
      setDir(order(id) >= order(cur) ? 1 : -1)
      return id
    })
  }

  // Một lượt tự lướt Bắc → Trung → Nam → Bắc khi section vào giữa màn hình; người dùng chạm là dừng
  useEffect(() => {
    const timers = []
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        TOUR.forEach((id, i) => timers.push(setTimeout(() => !touched.current && select(id, false), i * STEP_MS)))
      },
      { rootMargin: '-35% 0px -35% 0px' },
    )
    io.observe(sectionRef.current)
    return () => {
      io.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [])

  const onTabKey = (e, i) => {
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: AM_THUC.length - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    const j = (next + AM_THUC.length) % AM_THUC.length
    select(AM_THUC[j].id)
    tabsRef.current[j].focus()
  }

  const tabs = (
    <div role="tablist" aria-label="Chọn miền" className="inline-flex rounded-full border-2 border-muc p-1">
      {AM_THUC.map((r, i) => {
        const on = r.id === active
        return (
          <button
            key={r.id}
            ref={(el) => (tabsRef.current[i] = el)}
            type="button"
            role="tab"
            id={`am-thuc-tab-${r.id}`}
            aria-selected={on}
            aria-controls="am-thuc-panel"
            tabIndex={on ? 0 : -1}
            onClick={() => select(r.id)}
            onKeyDown={(e) => onTabKey(e, i)}
            className={`min-h-11 rounded-full px-5 font-bold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-son ${
              on ? 'bg-muc text-giay' : 'hover:text-son'
            }`}
          >
            {r.tab}
          </button>
        )
      })}
    </div>
  )

  return (
    <Section id="am-thuc" className="giay-noise overflow-x-clip px-4 pt-24 pb-28 md:px-16 md:pb-36">
      <div ref={sectionRef} className="relative z-20 mx-auto max-w-7xl">
        <h2 className="mt-10 max-w-3xl font-display text-5xl leading-[0.95] font-extrabold tracking-tight md:text-7xl">
          Mỗi miền một mâm, chung một nỗi nhớ.
        </h2>

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:items-center">
          <VietnamMap
            regions={AM_THUC}
            active={active}
            onSelect={select}
            className="hidden w-full max-w-md justify-self-center lg:col-span-5 lg:block"
          />

          <div className="lg:col-span-7">
            <div className="flex items-center justify-between gap-4">
              {tabs}
              <VietnamMap regions={AM_THUC} active={active} onSelect={select} compact className="w-24 shrink-0 lg:hidden" />
            </div>

            <div
              id="am-thuc-panel"
              role="tabpanel"
              aria-labelledby={`am-thuc-tab-${active}`}
              className="mt-6 grid overflow-hidden rounded-3xl border-2 border-muc bg-white/60 sm:grid-cols-2"
            >
              <div className="relative aspect-4/5">
                {AM_THUC.map((r) => (
                  <Photo key={r.id} region={r} shown={r.id === active} />
                ))}
              </div>
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                <motion.div
                  key={active}
                  custom={dir}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, x: dir * 48 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -48 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="flex flex-col p-6 md:p-8"
                >
                  <p className="font-display text-4xl font-extrabold tracking-tight text-son md:text-5xl">{region.name}</p>
                  <p className="mt-3 text-lg leading-snug">{region.lead}</p>
                  <ul className="mt-6 space-y-4">
                    {region.dishes.map((d) => (
                      <li key={d.name} className="flex gap-3">
                        <DishIcon name={d.icon} className="mt-0.5 size-7 shrink-0 text-son" />
                        <p className="text-sm leading-snug">
                          <span className="font-bold">{d.name}.</span> {d.note}
                        </p>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>

        <p className="mt-12 text-xs leading-relaxed opacity-70">
          Ảnh:{' '}
          {AM_THUC.map((r, i) => (
            <span key={r.id}>
              {i > 0 && ', '}
              <a href={r.photo.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-son">
                {r.photo.author}
              </a>
            </span>
          ))}{' '}
          / Pexels.
        </p>
      </div>
    </Section>
  )
}
