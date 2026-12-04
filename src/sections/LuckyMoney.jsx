import { motion, MotionConfig } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import Section from '../components/Section.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import Sky from '../components/Sky.jsx'
import NightScene from '../components/NightScene.jsx'
import { Blossom } from '../components/splash/Blossom.jsx'
import { useStore } from '../store.js'
import { SECTIONS } from '../sections.js'
import { themes, pickWish } from '../themes.js'
import { MAX_NAME, cleanName, renderShareImage, slugify } from '../lib/share.js'
import { isMobile } from '../lib/device.js'
import { keepInView } from '../lib/scroll.js'
import { THEME_BLOSSOM, drawPattern, loadCanvasFonts } from '../three/patterns.js'
import { SECTION_IDS, getPose, stageBox } from '../three/poses.js'

const SHAKE_MS = 400
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const mobile = isMobile()

const ORDER = String(SECTIONS.findIndex((s) => s.id === 'nhan-li-xi')).padStart(2, '0')
const LUCKY = SECTION_IDS.indexOf('nhan-li-xi')
const desk = stageBox(LUCKY, false)
const phone = stageBox(LUCKY, true)
const STAGE = { '--sx-md': `${desk.left}svh`, '--sy-md': `${desk.top}svh` }
const ANCHOR = {
  ...STAGE,
  '--sx': `${phone.left}svh`,
  '--sy': `${phone.top}svh`,
  '--sw': `${phone.width}svh`,
  '--sh': `${phone.height}svh`,
  '--sw-md': `${desk.width}svh`,
  '--sh-md': `${desk.height}svh`,
}
const BASE = { '--sx-md': `${desk.left}svh`, '--sy-md': `${desk.top + getPose(LUCKY, false).scale * desk.unit * 1.1}svh` }
const AT_STAGE = 'md:left-[calc(50%+var(--sx-md))] md:top-(--sy-md)'

const RECIPIENTS = [
  ['Bố mẹ', 'gia-dinh'],
  ['Ông bà', 'gia-dinh'],
  ['Người yêu', 'tinh-yeu'],
  ['Bạn thân', 'ban-be'],
  ['Sếp', 'cong-viec'],
  ['Đồng nghiệp', 'cong-viec'],
]
const STEPS = ['Nhập tên', 'Mở bao', 'Tải ảnh gửi đi']

function useShareImage(gift, theme) {
  const [image, setImage] = useState(null)
  useEffect(() => {
    if (!gift) return
    let url = null
    let cancelled = false
    renderShareImage({ name: gift.name, theme, wish: gift.wish })
      .then((blob) => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        setImage({ blob, url })
      })
      .catch(() => !cancelled && setImage({ error: true }))
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
      setImage(null)
    }
  }, [gift, theme])
  return image
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  )
}

function BanhChung({ className = '' }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={className}>
      <g transform="rotate(-7 20 20)">
        <rect x="2" y="2" width="36" height="36" rx="4.8" fill="#2f7d3a" stroke="#1d4f25" strokeWidth="2" />
        <rect x="5.6" y="5.6" width="28.8" height="28.8" rx="3.2" fill="#4c9a4f" />
        <path d="M8.8 2V38M31.2 2V38M2 8.8H38M2 31.2H38" stroke="#f3e6c4" strokeWidth="2.4" />
      </g>
    </svg>
  )
}

function MiniEnvelope({ theme, className = '' }) {
  const ref = useRef()
  useEffect(() => {
    const paint = () => {
      const c = ref.current
      if (c) drawPattern(c.getContext('2d'), theme, c.width, c.height)
    }
    paint()
    loadCanvasFonts().then(paint)
  }, [theme])
  return <canvas ref={ref} width={96} height={192} aria-hidden="true" className={className} />
}

function MiniBranch({ kind, className = '' }) {
  return (
    <svg viewBox="0 0 60 40" aria-hidden="true" className={className}>
      <path d="M0 6Q20 14 52 14M24 12Q30 26 40 32" stroke="#5a2a12" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <Blossom x={18} y={11} rotate={10} scale={0.55} kind={kind} />
      <Blossom x={50} y={14} rotate={40} scale={0.65} kind={kind} />
      <Blossom x={40} y={32} rotate={70} scale={0.5} kind={kind} />
    </svg>
  )
}

function Steps({ current }) {
  return (
    <ol aria-label="Các bước" className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-2 text-sm font-bold">
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === current ? 'step' : undefined} className={`flex items-center gap-2 ${i === current ? 'text-nhu' : 'text-ink/65'}`}>
          <span className={`grid size-6 place-items-center rounded-full border-2 text-xs ${i <= current ? 'border-nhu bg-nhu text-dem' : 'border-ink/40'}`}>{i + 1}</span>
          {label}
          {i < STEPS.length - 1 && (
            <span aria-hidden="true" className="text-ink/40">
              →
            </span>
          )}
        </li>
      ))}
    </ol>
  )
}

function Preview({ name, theme }) {
  return (
    <figure className="mt-5 flex items-center gap-4">
      <div
        className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-lg border-2 border-muc px-2 pt-2 text-center shadow-[3px_3px_0_#1a1a1a]"
        style={{ backgroundColor: theme.pickBg, color: theme.pickInk }}
      >
        <p className="text-[0.55rem] font-bold">Lì xì cho:</p>
        <p className="truncate font-display text-xs leading-tight font-extrabold">{name || '…'}</p>
        <MiniBranch kind={THEME_BLOSSOM[theme.pattern]} className="absolute top-[36%] left-0 w-10" />
        <MiniBranch kind={THEME_BLOSSOM[theme.pattern]} className="absolute top-[56%] right-0 w-10 -scale-x-100" />
        <MiniEnvelope theme={theme} className="relative mx-auto mt-1.5 h-[4.5rem] w-9 -rotate-3 rounded-[2px] shadow-md" />
        <BanhChung className="absolute right-1.5 bottom-1.5 size-5" />
      </div>
      <figcaption className="text-sm text-ink/80">Xem trước ảnh sẽ tải về. Gõ tới đâu, tên hiện tới đó.</figcaption>
    </figure>
  )
}

function GiftForm({ theme, name, onName, chip, onChip, onSubmit }) {
  const clean = cleanName(name)
  const submit = (e) => {
    e.preventDefault()
    if (clean) onSubmit(clean)
  }

  return (
    <>
      <div role="group" aria-label="Chọn nhanh người nhận" className="-mx-6 mt-5 flex gap-2 overflow-x-auto px-6 pb-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
        {RECIPIENTS.map(([label]) => (
          <button
            key={label}
            type="button"
            aria-pressed={chip === label}
            onClick={() => onChip(label)}
            className="min-h-9 shrink-0 rounded-full border-2 border-muc px-3 text-sm font-bold transition-colors hover:bg-muc/10 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-muc aria-pressed:bg-muc aria-pressed:text-giay"
          >
            {label}
          </button>
        ))}
      </div>
      <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={submit}>
        <label htmlFor="ten-nguoi-nhan" className="sr-only">
          Tên người nhận
        </label>
        <input
          id="ten-nguoi-nhan"
          name="ten"
          type="text"
          value={name}
          onChange={(e) => onName(e.target.value)}
          maxLength={MAX_NAME}
          autoComplete="off"
          enterKeyHint="go"
          placeholder="Tên người nhận"
          className="min-h-12 flex-1 rounded-full border-2 border-muc bg-white/70 px-5 text-base text-ink shadow-[4px_4px_0_#1a1a1a] placeholder:text-ink/55 focus-visible:outline-3 focus-visible:outline-offset-2"
          style={{ outlineColor: theme.envelope }}
        />
        <button
          type="submit"
          disabled={!clean}
          className="press min-h-12 rounded-full border-2 border-muc px-8 font-bold focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-muc disabled:cursor-not-allowed disabled:opacity-50"
          style={{ backgroundColor: theme.envelope, color: theme.envelopeInk }}
        >
          Mở bao
        </button>
      </form>
      <Preview name={clean} theme={theme} />
      <p className="mt-4 flex items-center gap-2 text-sm text-ink/80">
        <LockIcon />
        Tên chỉ nằm trên máy bạn, không gửi đi đâu.
      </p>
    </>
  )
}

function WishCard({ gift, theme }) {
  const headingRef = useRef()
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    const id = setTimeout(() => keepInView(headingRef.current?.closest('[data-wish]')), reducedMotion ? 0 : 750)
    return () => clearTimeout(id)
  }, [])

  return (
    <div className={`relative z-20 mx-auto mb-8 w-full max-w-sm md:absolute md:mb-0 md:w-80 md:-translate-x-1/2 md:-translate-y-1/2 ${AT_STAGE}`} style={STAGE}>
      <motion.div
        initial={{ opacity: 0, y: 120 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
        aria-live="polite"
        data-wish
        className="rounded-2xl border-2 border-muc bg-[#fff8ec] p-6 text-center text-muc shadow-[6px_6px_0_#1a1a1a]"
      >
        <p className="font-mono text-xs font-medium tracking-[0.25em] uppercase">Lì xì cho</p>
        <h3 ref={headingRef} tabIndex={-1} className="mt-1 font-display text-4xl font-extrabold tracking-tight break-words focus:outline-none">
          {gift.name}
        </h3>
        <p className="mt-4 text-lg leading-relaxed">{gift.wish.text}</p>
        <p className="mt-4 inline-block rounded-full border-2 border-muc px-5 py-2 font-bold" style={{ backgroundColor: theme.envelope, color: theme.envelopeInk }}>
          Mệnh giá: {gift.wish.value}
        </p>
      </motion.div>
    </div>
  )
}

function GiftActions({ gift, theme, onAnother, onReset }) {
  const image = useShareImage(gift, theme)
  const fileName = `li-xi-${slugify(gift.name)}.png`
  const file = image?.blob ? new File([image.blob], fileName, { type: 'image/png' }) : null
  const canShare = Boolean(file && navigator.canShare?.({ files: [file] }))
  const ghost = 'min-h-12 rounded-full border-2 border-muc px-5 font-bold focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-muc'

  const share = async () => {
    try {
      await navigator.share({ files: [file], title: 'Lì xì Tết Đinh Mùi', text: `Lì xì cho ${gift.name}` })
    } catch (err) {
      if (err.name !== 'AbortError') console.warn(err)
    }
  }

  return (
    <div>
      <div className="flex items-center gap-4">
        {image?.url ? (
          <img src={image.url} alt={`Ảnh lì xì cho ${gift.name}`} className="w-28 shrink-0 rounded-lg border-2 border-muc shadow-[3px_3px_0_#1a1a1a]" />
        ) : (
          <div className="grid aspect-[4/5] w-28 shrink-0 place-items-center rounded-lg border-2 border-dashed border-muc/40 text-xs">{image?.error ? 'Lỗi' : 'Đang tạo…'}</div>
        )}
        <p className="text-sm text-ink/80">
          {image?.error ? 'Chưa tạo được ảnh, bạn thử lại nhé.' : 'Ảnh đã sẵn sàng để gửi. Trên điện thoại có thể nhấn giữ ảnh để lưu.'}
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {image?.url && (
          <a
            href={image.url}
            download={fileName}
            className="press inline-flex min-h-12 items-center rounded-full border-2 border-muc px-6 font-bold focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-muc"
            style={{ backgroundColor: theme.envelope, color: theme.envelopeInk }}
          >
            Tải ảnh
          </a>
        )}
        {canShare && (
          <button type="button" onClick={share} className={ghost}>
            Chia sẻ
          </button>
        )}
        <button type="button" onClick={onAnother} className={ghost}>
          Lấy lời chúc khác
        </button>
        <button type="button" onClick={onReset} className={ghost}>
          Lì xì người khác
        </button>
      </div>
    </div>
  )
}

export default function LuckyMoney() {
  const theme = themes[useStore((s) => s.themeIndex)]
  const opened = useStore((s) => s.opened)
  const opening = useStore((s) => s.opening)
  const [name, setName] = useState('')
  const [chip, setChip] = useState(null)
  const [gift, setGift] = useState(null)
  const [burst, setBurst] = useState(0)
  const timer = useRef()
  const cardRef = useRef()

  useEffect(() => {
    if (!opened) return
    setBurst((b) => b + 1)
  }, [opened])

  useEffect(() => () => clearTimeout(timer.current), [])

  const pickChip = (label) => {
    setChip(label)
    setName(label)
  }

  const open = (recipient) => {
    if (opening || opened) return
    const group = RECIPIENTS.find(([label]) => label === chip)?.[1] ?? theme.wishGroup
    setGift({ name: recipient, group, wish: pickWish(group) })
    useStore.getState().open()
    timer.current = setTimeout(() => useStore.getState().finishOpening(), reducedMotion ? 0 : SHAKE_MS)
  }

  const another = () => setGift((g) => ({ ...g, wish: pickWish(g.group, Math.random, g.wish.text) }))

  const reset = () => {
    clearTimeout(timer.current)
    setGift(null)
    setName('')
    setChip(null)
    useStore.getState().close()
  }

  const step = opened ? 2 : opening ? 1 : 0

  return (
    <MotionConfig reducedMotion="user">
      <Section
        id="nhan-li-xi"
        showLabel={false}
        className="flex min-h-svh flex-col px-4 pt-[46svh] pb-32 md:grid md:grid-cols-12 md:items-center md:gap-8 md:px-16 md:pt-44 md:pb-24"
      >
        <NightScene />
        <div
          data-env-anchor
          aria-hidden="true"
          className="pointer-events-none absolute top-(--sy) left-[calc(50%+var(--sx))] h-(--sh) w-(--sw) -translate-1/2 md:top-(--sy-md) md:left-[calc(50%+var(--sx-md))] md:h-(--sh-md) md:w-(--sw-md)"
          style={ANCHOR}
        />
        <Sky burst={burst} originRef={cardRef} mobile={mobile} />
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute z-0 hidden h-[7svh] w-[36svh] -translate-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(255,214,120,0.8)_0%,rgba(232,182,76,0.3)_45%,transparent_72%)] ring-1 ring-nhu/50 md:block ${AT_STAGE}`}
          style={BASE}
        />
        {opened && gift && <WishCard gift={gift} theme={theme} />}

        <div className="relative z-20 md:col-span-6 md:col-start-7 md:max-w-xl">
          <SectionLabel index={ORDER} label="NHẬN LÌ XÌ" />
          <h2 className="mt-3 font-display text-5xl font-extrabold tracking-tight md:text-7xl">
            Nhận lì xì <span className="text-nhu">ảo</span>
          </h2>
          <Steps current={step} />
          <div
            ref={cardRef}
            className="relative mt-6 min-h-[22rem] w-full rounded-3xl border-2 border-muc bg-theme p-6 text-ink shadow-[6px_6px_0_#1a1a1a] md:p-8"
            style={{ '--bg': '#fff4e0', '--ink': '#1a1a1a' }}
          >
            {opened && gift ? (
              <GiftActions gift={gift} theme={theme} onAnother={another} onReset={reset} />
            ) : opening ? (
              <p className="min-h-12 text-lg font-bold" aria-live="polite">
                Bao đang mở…
              </p>
            ) : (
              <>
                <p className="text-lg">Nhập tên hoặc chọn nhanh người nhận. Bao sẽ mở ra một lời chúc và một mệnh giá rất riêng.</p>
                <GiftForm theme={theme} name={name} onName={setName} chip={chip} onChip={pickChip} onSubmit={open} />
              </>
            )}
          </div>
        </div>
      </Section>
    </MotionConfig>
  )
}
