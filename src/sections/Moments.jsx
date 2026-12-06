import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Section from '../components/Section.jsx'
import Photo from '../components/gallery/Photo.jsx'
import Lightbox from '../components/gallery/Lightbox.jsx'
import { Blossom } from '../components/splash/Blossom.jsx'
import { GALLERY, QUOTES, TRACK } from '../data/gallery.js'
import IMAGES from '../data/gallery-images.json'
import COLORS from '../data/gallery-colors.json'
import { activeIndex, blendAt, PIN_QUERY, scrollForIndex, sizesFor, srcSet, wrap } from '../lib/gallery.js'
import { cssOklch, mixOklch, mixScheme, oklchToHex } from '../lib/oklch.js'
import { writePageColors } from '../components/PageColors.jsx'
import { useStore } from '../store.js'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const byId = Object.fromEntries(GALLERY.map((p, i) => [p.id, { item: p, index: i }]))
const authors = [...new Map(GALLERY.map((p) => [p.authorUrl, p.author])).entries()]
const pad = (n) => String(n).padStart(2, '0')
// Quãng cuộn = quãng trượt ngang × SCRUB (<1 là cuộn ít mà ảnh chạy nhanh hơn)
const SCRUB = 0.55
// Mục có màu riêng trên dải (12 ảnh + 2 thẻ câu đối; ô bánh chưng 3D không tính), bảng màu sinh bởi scripts/gallery-colors.mjs
const COLORED = TRACK.filter((k) => k !== 'banh')
const LERP = 0.12 // làm mượt thêm mỗi khung hình để cuộn nhanh không nhấp nháy

if (import.meta.env.DEV)
  console.table(Object.fromEntries(Object.entries(COLORS).map(([k, c]) => [k, { bg: oklchToHex(c.bg), bgDeep: oklchToHex(c.bgDeep), accent: oklchToHex(c.accent), ink: c.ink }])))

// Cành mai trang trí: thân + lá + hoa, vẽ trong khung 120×120 neo ở góc trên phải
function MaiBranch({ className }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={`pointer-events-none absolute ${className}`}>
      <path d="M122 -2 Q90 20 70 34 T22 58" fill="none" stroke="#5a3a22" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M86 24 Q84 44 92 62" fill="none" stroke="#5a3a22" strokeWidth="2" strokeLinecap="round" />
      <path d="M50 46 Q40 36 38 22" fill="none" stroke="#5a3a22" strokeWidth="1.6" strokeLinecap="round" />
      {[
        [78, 30, -30],
        [60, 42, 150],
        [96, 50, 70],
        [34, 54, -120],
      ].map(([x, y, r]) => (
        <path key={`${x}-${y}`} d="M0 0 Q6 -5 13 0 Q6 5 0 0Z" fill="#5c7a2e" transform={`translate(${x} ${y}) rotate(${r})`} />
      ))}
      <Blossom kind="mai" x={66} y={36} rotate={10} scale={1} />
      <Blossom kind="mai" x={92} y={64} rotate={40} scale={0.8} />
      <Blossom kind="mai" x={38} y={22} rotate={-15} scale={0.75} />
      <Blossom kind="mai" x={24} y={58} rotate={25} scale={0.65} />
      <Blossom kind="mai" bud x={100} y={16} rotate={6} scale={0.9} />
      <Blossom kind="mai" bud x={48} y={52} rotate={-8} scale={0.8} />
    </svg>
  )
}

function Quote({ quote }) {
  return (
    <blockquote className="relative flex h-full flex-col justify-center overflow-hidden rounded-2xl bg-son p-5 text-giay md:p-8 lg:motion-safe:h-[40vh] lg:motion-safe:w-88">
      <MaiBranch className="-top-1 -right-1 w-24 md:w-36" />
      <MaiBranch className="-bottom-1 -left-1 w-16 rotate-180 opacity-90 md:w-24" />
      {quote.lines.map((line) => (
        <p key={line} className="relative font-display text-lg leading-snug font-extrabold md:text-3xl">
          {line}
        </p>
      ))}
      <cite className="relative mt-4 font-mono text-[0.65rem] tracking-[0.2em] not-italic uppercase opacity-80">{quote.source}</cite>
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

        // Màu nền theo ảnh đang ở giữa: nội suy OKLCH giữa 2 mục kẹp tâm màn hình, theo vị trí thật của dải (đã gồm độ trễ scrub)
        const section = pinRef.current.closest('section')
        const root = document.documentElement
        // Nền/mực tĩnh (màu trung bình, do Section đặt) để trả lại khi thôi ghim
        const still = ['--bg', '--ink'].map((k) => [k, section.style.getPropertyValue(k)])
        const items = [...track.querySelectorAll('li[data-kk]')]
        const cols = COLORED.map((k) => COLORS[k])
        let itemCenters = []
        const measureItems = () => {
          const left = track.getBoundingClientRect().left
          const [lo, hi] = [window.innerWidth / 2, travel() + window.innerWidth / 2]
          // Kẹp vào quãng tâm màn hình đi tới được: ảnh pháo hoa nằm quá tâm khi dải hết hành trình vẫn phải đạt đủ màu
          itemCenters = items.map((li) => {
            const r = li.getBoundingClientRect()
            return Math.min(hi, Math.max(lo, r.left - left + r.width / 2))
          })
        }
        const target = () => {
          const [i, j, t] = blendAt(itemCenters, window.innerWidth / 2 - gsap.getProperty(track, 'x'))
          // Sáng ↔ tối (ảnh pháo hoa): dồn cú chuyển vào 20% giữa, quãng nền lưng chừng (chữ nào cũng kém tương phản) thật ngắn
          const steep = Math.abs(cols[i].bg[0] - cols[j].bg[0]) > 0.3
          return mixScheme(cols[i], cols[j], steep ? Math.min(1, Math.max(0, (t - 0.4) / 0.2)) : t)
        }
        let cur = null
        const last = {}
        const write = (c) => {
          const css = { '--bg': cssOklch(c.bg), '--kk-bg-deep': cssOklch(c.bgDeep), '--kk-accent': cssOklch(c.accent), '--ink': c.ink }
          for (const k in css) if (last[k] !== css[k]) section.style.setProperty(k, (last[k] = css[k]))
          if (useStore.getState().activeSection === 'khoanh-khac' && (last.page !== css['--bg'] || last.pageInk !== c.ink))
            writePageColors((last.page = css['--bg']), (last.pageInk = c.ink))
        }
        const tick = () => {
          const to = target()
          cur = cur ? { bg: mixOklch(cur.bg, to.bg, LERP), bgDeep: mixOklch(cur.bgDeep, to.bgDeep, LERP), accent: mixOklch(cur.accent, to.accent, LERP), ink: to.ink } : to
          write(cur)
        }
        const snap = () => write((cur = target()))
        // Chỉ chạy mỗi khung hình khi section đang hiện; rời đi thì chốt đúng màu đích
        const onActive = (id, prev) => {
          if (id === 'khoanh-khac') {
            gsap.killTweensOf(root)
            last.page = last.pageInk = null
            snap()
            gsap.ticker.add(tick)
          } else if (prev === 'khoanh-khac') {
            gsap.ticker.remove(tick)
            snap()
          }
        }
        const unsub = useStore.subscribe((s, p) => s.activeSection !== p.activeSection && onActive(s.activeSection, p.activeSection))
        const refresh = () => {
          measureItems()
          snap()
        }
        ScrollTrigger.addEventListener('refresh', refresh)
        refresh()
        if (useStore.getState().activeSection === 'khoanh-khac') onActive('khoanh-khac')
        // Dải gradient đầu section sau lấy màu mục cuối (pháo hoa)
        root.style.setProperty('--kk-end', cssOklch(cols.at(-1).bg))

        return () => {
          pinState.current = null
          unsub()
          gsap.ticker.remove(tick)
          ScrollTrigger.removeEventListener('refresh', refresh)
          root.style.removeProperty('--kk-end')
          for (const [k, v] of still) section.style.setProperty(k, v)
          section.style.setProperty('--kk-bg-deep', cssOklch(COLORS.avg.bgDeep))
          section.style.setProperty('--kk-accent', cssOklch(COLORS.avg.accent))
        }
      })
      return () => mm.revert()
    },
    { scope: pinRef },
  )

  const onFocus = (e) => {
    const pin = pinState.current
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
      style={{ '--kk-bg-deep': cssOklch(COLORS.avg.bgDeep), '--kk-accent': cssOklch(COLORS.avg.accent) }}
      className="giay-noise px-4 pt-24 pb-28 md:px-16 md:pb-36 lg:motion-safe:px-0 lg:motion-safe:pt-0"
    >
      <div ref={pinRef} className="relative z-20 lg:motion-safe:h-svh lg:motion-safe:overflow-clip">
        {/* Bóng nhẹ hai mép trái/phải (bgDeep), mờ dần trên/dưới để khỏi thành vạch khi hết ghim + quầng sáng accent sau ảnh đang ở giữa để nền "ăn" màu ảnh */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden bg-[linear-gradient(90deg,var(--kk-bg-deep),transparent_22%,transparent_78%,var(--kk-bg-deep))] opacity-50 [mask-image:linear-gradient(transparent,#000_20%,#000_80%,transparent)] lg:motion-safe:block" />
        <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 hidden size-[80vh] -translate-1/2 bg-[radial-gradient(closest-side,var(--kk-accent),transparent)] opacity-15 lg:motion-safe:block" />
        <div
          ref={trackRef}
          className="relative mt-14 lg:motion-safe:mt-0 lg:motion-safe:flex lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:items-center lg:motion-safe:gap-16 lg:motion-safe:px-16 lg:motion-safe:pt-32 lg:motion-safe:pb-24"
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
                data-kk={k === 'banh' ? undefined : k}
                aria-hidden={k === 'banh' || undefined}
                className="even:translate-y-12 lg:motion-safe:shrink-0 lg:motion-safe:odd:self-start lg:motion-safe:even:translate-y-0 lg:motion-safe:even:self-end"
              >
                <Cell k={k} onOpen={setOpen} onFocus={onFocus} />
              </li>
            ))}
          </ol>
        </div>
        <div aria-hidden="true" className="absolute right-16 bottom-10 left-16 hidden items-center gap-4 lg:motion-safe:flex">
          <span className="font-mono text-xs tracking-[0.2em] text-(--kk-accent)">
            <span ref={countRef}>01</span> / {pad(GALLERY.length)}
          </span>
          <span className="h-0.5 flex-1 bg-current/15">
            <span ref={barRef} className="block h-full origin-left scale-x-0 bg-(--kk-accent)" />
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
