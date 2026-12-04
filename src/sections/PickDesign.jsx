import { AnimatePresence, motion, MotionConfig } from 'framer-motion'
import Section from '../components/Section.jsx'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import { SECTION_IDS, stageBox } from '../three/poses.js'

const SCALES = [
  ['luck', 'May mắn'],
  ['tradition', 'Truyền thống'],
  ['cute', 'Dễ thương'],
]

const PICK = SECTION_IDS.indexOf('chon-mau')
const desk = stageBox(PICK, false)
const phone = stageBox(PICK, true)
const STAGE = {
  '--sx': `${phone.left}svh`,
  '--sy': `${phone.top}svh`,
  '--sw': `${phone.width}svh`,
  '--sh': `${phone.height}svh`,
  '--sx-md': `${desk.left}svh`,
  '--sy-md': `${desk.top}svh`,
  '--sw-md': `${desk.width}svh`,
  '--sh-md': `${desk.height}svh`,
}
const AT_STAGE = 'left-[calc(50%+var(--sx))] top-(--sy) md:left-[calc(50%+var(--sx-md))] md:top-(--sy-md)'

const LETTER = {
  hidden: { y: '0.55em', opacity: 0 },
  shown: { y: 0, opacity: 1 },
  gone: { y: '-0.55em', opacity: 0 },
}

const pad = (n) => String(n).padStart(2, '0')

function Dots({ value }) {
  return (
    <span aria-hidden="true" className="tracking-[0.15em]">
      {'●'.repeat(value)}
      <span className="opacity-35">{'●'.repeat(5 - value)}</span>
    </span>
  )
}

function Title({ theme }) {
  return (
    <h2 className="mt-8 grid min-h-[2.2em] content-start pt-[0.3em] font-display text-[clamp(3rem,5.4vw,6rem)] leading-[0.95] font-extrabold tracking-tight">
      <span className="sr-only">{theme.name}</span>
      <AnimatePresence initial={false}>
        <motion.span
          key={theme.id}
          aria-hidden="true"
          className="col-start-1 row-start-1"
          initial="hidden"
          animate="shown"
          exit="gone"
          transition={{ staggerChildren: 0.04 }}
        >
          {theme.upper.split(' ').map((word, w) => (
            <span key={w} className="inline-block whitespace-nowrap">
              {Array.from(word).map((ch, i) => (
                <motion.span key={i} variants={LETTER} transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }} className="inline-block">
                  {ch}
                </motion.span>
              ))}
              {' '}
            </span>
          ))}
        </motion.span>
      </AnimatePresence>
    </h2>
  )
}

function Counter({ index }) {
  return (
    <span className="inline-grid h-[1.25em] overflow-hidden align-bottom">
      <AnimatePresence initial={false}>
        <motion.span
          key={index}
          className="col-start-1 row-start-1"
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
        >
          {pad(index + 1)}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

export default function PickDesign() {
  const themeIndex = useStore((s) => s.themeIndex)
  const setTheme = useStore((s) => s.setTheme)
  const hover = useStore((s) => s.envelopeHover)
  const current = themes[themeIndex]
  const go = (i) => setTheme((i + themes.length) % themes.length)

  return (
    <Section id="chon-mau" className="min-h-svh px-4 pt-[64svh] pb-24 md:px-16 md:pt-40 md:pb-28">
      <MotionConfig reducedMotion="user">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden" style={STAGE}>
          <div className={`sunburst ${AT_STAGE}`} style={{ '--hero-sunburst': 'var(--pick-sunburst)', animationDuration: '60s' }} />
          <AnimatePresence initial={false}>
            <motion.p
              key={current.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 0.15, scale: 1 }}
              exit={{ opacity: 0, scale: 1.06 }}
              transition={{ duration: 0.6 }}
              className={`absolute ${AT_STAGE} -translate-1/2 font-display text-[min(40svh,46vw)] leading-none font-extrabold whitespace-nowrap text-transparent [-webkit-text-stroke:2px_var(--pick-ink)] md:text-[min(58svh,24vw)]`}
            >
              {current.mark}
            </motion.p>
          </AnimatePresence>
          <div data-env-anchor className={`absolute ${AT_STAGE} h-(--sh) w-(--sw) -translate-1/2 md:h-(--sh-md) md:w-(--sw-md)`} />
          <div data-anchor="pick-prev" className="absolute top-[80svh] left-[calc(50%+var(--sx-md)-26svh)] hidden size-8 md:block" />
          <div data-anchor="pick-next" className="absolute top-[38svh] left-[calc(50%+var(--sx-md)+38svh)] hidden size-8 md:block" />
        </div>

        <div
          role="tooltip"
          className={`pointer-events-none absolute top-[7svh] left-[calc(50%+var(--sx-md))] z-20 hidden -translate-x-1/2 rounded-full bg-muc px-4 py-2 text-sm font-bold whitespace-nowrap text-giay transition-opacity duration-200 md:block ${hover ? 'opacity-100' : 'opacity-0'}`}
          style={STAGE}
        >
          Bấm vào bao để đổi mẫu
        </div>

        <p className="absolute top-24 right-16 z-20 hidden font-mono text-sm font-medium tracking-[0.2em] md:block" aria-hidden="true">
          <Counter index={themeIndex} /> / {pad(themes.length)}
        </p>

        <div className="relative z-20 md:grid md:grid-cols-12 md:gap-x-8">
          <div className="md:col-span-5" aria-live="polite">
            <p className="font-mono text-xs font-medium tracking-[0.25em] uppercase">
              Mẫu bao · {current.region}
              <span className="md:hidden">
                {' · '}
                {themeIndex + 1}/{themes.length}
              </span>
            </p>
            <Title theme={current} />
            <p className="mt-5 min-h-[4.9em] max-w-md text-lg leading-relaxed">{current.meaning}</p>
            <div className="mt-6 inline-block rounded-2xl border-2 border-dashed border-current/50 px-4 py-3">
              <p className="font-mono text-[11px] font-medium tracking-[0.2em] uppercase opacity-75">Lời chúc in kèm</p>
              <p className="mt-1 min-h-[2.75em] font-script text-2xl leading-snug">“{current.blessing}”</p>
            </div>
            <dl className="mt-7 grid max-w-sm gap-2 font-mono text-sm">
              {SCALES.map(([key, label]) => (
                <div key={key} className="flex items-center justify-between gap-4 border-b border-current/25 pb-2">
                  <dt className="tracking-[0.15em] uppercase">{label}</dt>
                  <dd aria-label={`${current.scores[key]} trên 5`}>
                    <Dots value={current.scores[key]} />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 min-h-[3em] text-lg">
              <span className="font-bold">Hợp với:</span> {current.suits}
            </p>
          </div>
        </div>

        <div className="relative z-30 mt-8 flex flex-wrap items-center gap-4 max-md:sticky max-md:bottom-3 max-md:gap-2 max-md:rounded-[1.75rem] max-md:bg-(--pick-bg)/90 max-md:p-2 max-md:backdrop-blur">
          <div
            className="inline-flex items-center gap-1.5 rounded-full border border-current/15 bg-white/15 p-1 backdrop-blur"
            role="group"
            aria-label="Chọn mẫu bao lì xì"
          >
            <button
              type="button"
              aria-label="Mẫu trước"
              onClick={() => go(themeIndex - 1)}
              className="grid size-10 place-items-center rounded-full text-xl font-bold transition-colors hover:bg-white/25"
            >
              ←
            </button>
            {themes.map((t, i) => (
              <button
                key={t.id}
                type="button"
                aria-label={t.name}
                aria-pressed={i === themeIndex}
                onClick={() => go(i)}
                className="size-7 rounded-full transition-transform hover:scale-110 aria-pressed:outline-2 aria-pressed:outline-offset-2 aria-pressed:outline-current"
                style={{ backgroundColor: t.envelope }}
              />
            ))}
            <button
              type="button"
              aria-label="Mẫu sau"
              onClick={() => go(themeIndex + 1)}
              className="grid size-10 place-items-center rounded-full text-xl font-bold transition-colors hover:bg-white/25"
            >
              →
            </button>
          </div>
          <a
            href="#nhan-li-xi"
            className="hard-shadow inline-flex min-h-12 items-center rounded-full border-2 border-muc bg-giay px-6 font-bold text-muc"
          >
            Nhận lì xì mẫu này →
          </a>
        </div>
      </MotionConfig>
    </Section>
  )
}
