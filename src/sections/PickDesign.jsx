import { Fragment, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Section from '../components/Section.jsx'
import Wave from '../components/Wave.jsx'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import { SECTION_IDS, stageBox } from '../three/poses.js'
import { envelopeKeyProps } from '../three/spin.js'
import { envelopeState } from '../three/envelopeState.js'
import { easeInOutCubic, jump, scrollToY } from '../lib/scroll.js'
import { themeNav } from '../lib/themeNav.js'
import { inkMix, mixHex, pickDuration, pourFill, pourState, segmentScroll, shownIndex, smoothstep, snapTarget, textIn, textOut, waveLevel, wavePath, waveY } from '../lib/pour.js'

gsap.registerPlugin(ScrollTrigger)

const N = themes.length
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const BUBBLES = 7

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
const linear = (t) => t
const pad = (n) => String(n).padStart(2, '0')
// Chữ tiêu đề tách theo từ, mỗi từ nhớ vị trí ký tự đầu để stagger liền mạch qua các từ
const WORDS = themes.map((t) => {
  let n = 0
  return t.upper.split(' ').map((word) => {
    const chars = Array.from(word)
    const item = { chars, start: n }
    n += chars.length
    return item
  })
})

function Dots({ value }) {
  return (
    <span aria-hidden="true" className="tracking-[0.15em]">
      {'●'.repeat(value)}
      <span className="opacity-35">{'●'.repeat(5 - value)}</span>
    </span>
  )
}

const Meaning = ({ theme }) => <p className="mt-3 max-w-md text-base leading-relaxed md:mt-5 md:text-lg">{theme.meaning}</p>

const Blessing = ({ theme }) => (
  <div className="mt-3 inline-block rounded-2xl border-2 border-dashed border-current/50 px-4 py-2 md:mt-5 md:py-3">
    <p className="font-mono text-[11px] font-medium tracking-[0.2em] uppercase opacity-75">Lời chúc in kèm</p>
    <p className="mt-1 font-script text-xl leading-snug md:text-2xl">“{theme.blessing}”</p>
  </div>
)

const Scales = ({ theme }) => (
  <dl className="mt-5 grid max-w-sm gap-2 font-mono text-sm max-md:hidden">
    {SCALES.map(([key, label]) => (
      <div key={key} className="flex items-center justify-between gap-4 border-b border-current/25 pb-2">
        <dt className="tracking-[0.15em] uppercase">{label}</dt>
        <dd aria-label={`${theme.scores[key]} trên 5`}>
          <Dots value={theme.scores[key]} />
        </dd>
      </div>
    ))}
  </dl>
)

const Suits = ({ theme }) => (
  <p className="mt-3 text-base md:mt-5 md:text-lg">
    <span className="font-bold">Hợp với:</span> {theme.suits}
  </p>
)

// Khối 2–5 trong nhịp chữ (0 nhãn, 1 tiêu đề)
const PIECES = [Meaning, Blessing, Scales, Suits]

function Details({ theme }) {
  return PIECES.map((Piece, i) => <Piece key={i} theme={theme} />)
}

// Một lớp nền của mẫu: màu, tia nắng, chữ mẫu viền mờ. Màu/chữ do JS tô thẳng (paintLayer) để đổi đúng frame, không qua React.
function Layer({ layerRef, className = '' }) {
  return (
    <div ref={layerRef} aria-hidden="true" className={`absolute inset-0 overflow-clip ${className}`}>
      <div className={`sunburst ${AT_STAGE}`} style={{ animationDuration: '60s', transition: 'none' }} />
      <p
        data-mark
        className={`absolute ${AT_STAGE} -translate-1/2 font-display text-[min(40svh,46vw)] leading-none font-extrabold whitespace-nowrap text-transparent opacity-15 [-webkit-text-stroke:2px_var(--mark-ink)] md:text-[min(58svh,24vw)]`}
      />
    </div>
  )
}

function paintLayer(el, theme) {
  el.style.backgroundColor = theme.pickBg
  el.style.setProperty('--hero-sunburst', theme.pickSunburst)
  el.style.setProperty('--mark-ink', theme.pickInk)
  el.querySelector('[data-mark]').textContent = theme.mark
}

function Pills({ themeIndex, onPick, busy }) {
  return (
    <div aria-busy={busy} className="inline-flex items-center gap-1 rounded-full border-2 border-(--pill-accent) bg-giay/90 p-1 text-muc backdrop-blur" role="group" aria-label="Chọn mẫu bao lì xì">
      <button type="button" aria-label="Mẫu trước" onClick={() => onPick((themeIndex + N - 1) % N)} className="grid size-10 place-items-center rounded-full text-xl font-bold hover:bg-muc/8">
        ←
      </button>
      {themes.map((t, i) => (
        <button
          key={t.id}
          type="button"
          aria-label={t.name}
          aria-pressed={i === themeIndex}
          onClick={() => onPick(i)}
          className="flex min-h-10 items-center gap-2 rounded-full px-2.5 text-sm font-semibold whitespace-nowrap transition-colors hover:bg-muc/8 aria-pressed:bg-muc/8 aria-pressed:outline-2 aria-pressed:-outline-offset-2 aria-pressed:outline-(--pill-accent) md:px-3.5"
        >
          <span aria-hidden="true" className="size-4 shrink-0 rounded-full ring-2 ring-muc/15" style={{ backgroundColor: t.envelope }} />
          <span className="max-lg:sr-only">{t.name}</span>
        </button>
      ))}
      <button type="button" aria-label="Mẫu sau" onClick={() => onPick((themeIndex + 1) % N)} className="grid size-10 place-items-center rounded-full text-xl font-bold hover:bg-muc/8">
        →
      </button>
    </div>
  )
}

const CTA = (
  <a href="#nhan-li-xi" className="hard-shadow inline-flex min-h-12 items-center rounded-full border-2 border-muc bg-giay px-6 font-bold whitespace-nowrap text-muc">
    Nhận lì xì mẫu này →
  </a>
)

// Ghim 4 màn: mỗi màn một mẫu, giữa hai mẫu lớp màu mẫu sau dâng từ đáy với mép sóng gợn; mọi thứ bám tiến độ cuộn.
function Pinned() {
  const themeIndex = useStore((s) => s.themeIndex)
  const hover = useStore((s) => s.envelopeHover)
  const box = useRef()
  const ink = useRef()
  const base = useRef()
  const pour = useRef()
  const svg = useRef()
  const backs = useRef([])
  const bubbles = useRef([])
  const counter = useRef()
  const hint = useRef()
  const bar = useRef()
  const letters = useRef(themes.map(() => []))
  const fades = useRef(themes.map(() => []))
  const st = useRef()
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const section = document.getElementById('chon-mau')
    const state = { cur: 0, next: 1, t: 0 }
    const scrub = { cur: 0, next: 1, t: 0 }
    const last = { cur: -1, next: -1, p: -1 }
    let w = box.current.clientWidth
    let h = box.current.clientHeight
    let inView = false
    // Đang cuộn bằng code tới một mẫu: snap tắt, click mới bị bỏ qua
    let moving = false

    const ro = new ResizeObserver(() => {
      if (!box.current) return
      w = box.current.clientWidth
      h = box.current.clientHeight
      svg.current.setAttribute('viewBox', `0 0 ${w} ${h}`)
      last.p = -1
    })
    ro.observe(box.current)

    const paint = (cur, next) => {
      paintLayer(base.current, themes[cur])
      paintLayer(pour.current, themes[next])
      for (const p of backs.current) p.setAttribute('fill', themes[next].pickBg)
      for (const b of bubbles.current) b.style.borderColor = themes[next].pickInk
    }

    const render = (time = 0) => {
      const trig = st.current
      // ScrollTrigger gọi onRefresh ngay trong lúc create, trước khi st.current được gán
      if (!trig || !box.current) return
      const p = trig.progress * (N - 1)
      const { cur, next, t } = pourState(p, N, state)
      if (cur !== last.cur || next !== last.next) {
        paint(cur, next)
        last.cur = cur
        last.next = next
      }

      // Lớp rót + 2 lớp sóng phía sau (nhạt hơn, lệch pha) + bọt nổi theo mép sóng
      const mobile = w < 768
      const amp = mobile ? 14 : 22
      const fill = pourFill(t)
      const level = waveLevel(fill, h, amp)
      const moving = fill > 0 && fill < 1
      pour.current.style.clipPath = moving ? `path('${wavePath(w, h, level, time, 0, amp)}')` : fill >= 1 ? 'none' : 'inset(100% 0 0 0)'
      backs.current.forEach((path, k) => {
        const on = moving && !mobile
        path.style.display = on ? '' : 'none'
        if (on) path.setAttribute('d', wavePath(w, h, level - 18 * (k + 1), time * (0.8 - k * 0.15), 1.9 * (k + 1), amp * 1.15))
      })
      bubbles.current.forEach((b, i) => {
        if (!moving || mobile) {
          b.style.opacity = 0
          return
        }
        const x = (w * (i + 0.5)) / BUBBLES + Math.sin(time + i) * 18
        const rise = (time * 0.32 + i * 0.37) % 1
        const y = waveY(x, w, level, time, 0, amp) - 10 - rise * 110
        b.style.opacity = Math.sin(Math.PI * rise) * 0.7
        b.style.transform = `translate(${x}px, ${y}px) scale(${0.6 + (i % 3) * 0.25})`
      })

      if (p !== last.p) {
        last.p = p
        // Màu chữ chỉ đổi trong khoảng lặng 0.45–0.55, lúc mọi khối chữ đang ẩn
        ink.current.style.color = mixHex(themes[cur].pickInk, themes[next].pickInk, inkMix(t))
        bar.current.style.setProperty('--pill-accent', mixHex(themes[cur].envelope, themes[next].envelope, t))
        for (let k = 0; k < N; k++) {
          const isCur = k === cur
          const isNext = k === next && next !== cur
          fades.current[k].forEach((el, r) => {
            if (!el) return
            let o = 0
            let y = 24
            if (isCur) {
              const l = textOut(t, r)
              o = 1 - l
              y = -24 * l
            } else if (isNext) {
              const l = textIn(t, r)
              o = l
              y = 24 * (1 - l)
            }
            el.style.opacity = o
            el.style.visibility = o > 0 ? '' : 'hidden'
            el.style.transform = `translateY(${y}px)`
          })
          const n = letters.current[k].length
          letters.current[k].forEach((el, j) => {
            const f = n > 1 ? j / (n - 1) : 0
            let y = 24
            let o = 0
            let clip = ''
            if (isCur) {
              // Ra: từng ký tự bị che dần từ dưới lên (khối tiêu đề, xong trước 0.45)
              const l = smoothstep(0.15 * f, 0.15 * f + 0.3, t)
              y = -24 * l
              o = l < 1 ? 1 : 0
              if (l > 0) clip = `inset(-0.5em -0.2em ${(-0.3 + 1.8 * l).toFixed(3)}em)`
            } else if (isNext) {
              const l = smoothstep(0.58 + 0.12 * f, 0.83 + 0.12 * f, t)
              y = 24 * (1 - l)
              o = l
            }
            el.style.transform = `translateY(${y}px)`
            el.style.opacity = o
            el.style.clipPath = clip
          })
        }
        counter.current.style.transform = `translateY(${-(cur + smoothstep(0.35, 0.65, t)) * 1.25}em)`
        hint.current.style.opacity = cur < N - 1 ? 1 : 0
      }

      // Hết đoạn ghim: thanh điều khiển ở đáy lớp sticky là thứ cuộn đi sau cùng (lộ dưới menu) → mờ dần trong 30% màn hình đầu
      const past = (window.scrollY - trig.end) / (0.3 * h)
      bar.current.style.opacity = past > 0 ? Math.max(0, 1 - past) : ''
      bar.current.style.visibility = past >= 1 ? 'hidden' : ''

      if (inView) {
        scrub.cur = cur
        scrub.next = next
        scrub.t = t
        envelopeState.scrub = scrub
      }
      // Mẫu toàn cục = mẫu đang hiện, trừ khi chỉ lướt qua theo link #anchor
      const s = useStore.getState()
      const want = shownIndex(state, s.themeIndex)
      if (!jump.active && s.activeSection === 'chon-mau' && want !== s.themeIndex) useStore.setState({ prevThemeIndex: s.themeIndex, themeIndex: want })
    }

    st.current = ScrollTrigger.create({ trigger: section, start: 'top top', end: 'bottom bottom', refreshPriority: -1, onRefresh: () => render() })
    const view = ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      refreshPriority: -1,
      onToggle: (self) => {
        inView = self.isActive
        if (inView) gsap.ticker.add(render)
        else {
          gsap.ticker.remove(render)
          envelopeState.scrub = null
        }
      },
    })

    // Dừng cuộn giữa hai mẫu → trôi nhẹ về mẫu gần nhất
    const snap = () => {
      const trig = st.current
      if (jump.active || moving || !trig.isActive) return
      const y = trig.start + snapTarget(trig.progress, N) * (trig.end - trig.start)
      if (Math.abs(y - window.scrollY) > 2) scrollToY(y, 0.4, { easing: easeInOutCubic })
    }
    ScrollTrigger.addEventListener('scrollEnd', snap)

    let guard
    const done = () => {
      clearTimeout(guard)
      moving = false
      setBusy(false)
    }
    themeNav.pick = (i) => {
      const trig = st.current
      const steps = Math.abs(i - trig.progress * (N - 1))
      if (moving || steps < 0.01) return
      moving = true
      setBusy(true)
      const duration = pickDuration(steps)
      // Lenis bỏ qua lệnh (không gọi onComplete) khi đang stop → mở khoá dự phòng
      guard = setTimeout(done, duration * 1000 + 400)
      // Điểm đến = tâm vùng nghỉ của mẫu i (trùng điểm snap) nên dừng xong snap không kéo lệch
      // Cuộn đều: lớp rót đã tự smoothstep theo tiến độ, chồng thêm ease-in-out sẽ dồn cả lần đổi màu vào ~0.3s giữa
      scrollToY(segmentScroll(trig.start, trig.end, i, N), duration, { easing: linear, lock: true, onComplete: done })
    }
    render()

    return () => {
      ro.disconnect()
      clearTimeout(guard)
      gsap.ticker.remove(render)
      ScrollTrigger.removeEventListener('scrollEnd', snap)
      st.current.kill()
      view.kill()
      themeNav.pick = null
      envelopeState.scrub = null
    }
  }, [])

  const pick = (i) => themeNav.pick?.(i)

  return (
    <Section id="chon-mau" className="h-[340svh] md:h-[400svh]">
      <div ref={box} className="sticky top-0 h-svh overflow-clip" style={STAGE}>
        <Layer layerRef={base} />
        <svg ref={svg} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" preserveAspectRatio="none">
          <path ref={(el) => (backs.current[0] = el)} opacity="0.3" />
          <path ref={(el) => (backs.current[1] = el)} opacity="0.55" />
        </svg>
        <Layer layerRef={pour} />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {Array.from({ length: BUBBLES }, (_, i) => (
            <span
              key={i}
              ref={(el) => (bubbles.current[i] = el)}
              className="absolute top-0 left-0 size-3 rounded-full border-2 opacity-0"
              style={{ borderRadius: i % 2 ? '50%' : '50% 0 50% 50%' }}
            />
          ))}
        </div>

        <div data-env-anchor aria-hidden="true" className={`pointer-events-none absolute ${AT_STAGE} h-(--sh) w-(--sw) -translate-1/2 md:h-(--sh-md) md:w-(--sw-md)`} />
        <div data-anchor="pick-prev" aria-hidden="true" className="pointer-events-none absolute top-[80svh] left-[calc(50%+var(--sx-md)-26svh)] hidden size-8 md:block" />
        <div data-anchor="pick-next" aria-hidden="true" className="pointer-events-none absolute top-[38svh] left-[calc(50%+var(--sx-md)+38svh)] hidden size-8 md:block" />
        <div {...envelopeKeyProps} className={`env-hit absolute ${AT_STAGE} z-10 h-(--sh) w-(--sw) -translate-1/2 md:h-(--sh-md) md:w-(--sw-md)`} />
      </div>

      {/* sticky luôn tạo stacking context: chữ/nút nằm ở khối ghim thứ hai (z-20) để đè lên bao 3D, còn lớp màu ở khối dưới canvas */}
      <div
        ref={ink}
        className="pointer-events-none sticky top-0 z-20 -mt-[100svh] h-svh [&_a]:pointer-events-auto [&_button]:pointer-events-auto"
        style={STAGE}
      >
        <div
          role="tooltip"
          className={`pointer-events-none absolute top-[7svh] left-[calc(50%+var(--sx-md))] z-20 hidden -translate-x-1/2 rounded-full bg-muc px-4 py-2 text-sm font-bold whitespace-nowrap text-giay transition-opacity duration-200 md:block ${hover ? 'opacity-100' : 'opacity-0'}`}
        >
          Kéo để xoay · Chạm để đổi mẫu
        </div>

        <p className="absolute top-24 right-16 z-20 hidden font-mono text-sm font-medium tracking-[0.2em] md:flex" aria-hidden="true">
          <span className="inline-block h-[1.25em] overflow-clip leading-[1.25em]">
            <span ref={counter} className="flex flex-col">
              {themes.map((t, i) => (
                <span key={t.id}>{pad(i + 1)}</span>
              ))}
            </span>
          </span>
          <span className="whitespace-pre"> / {pad(N)}</span>
        </p>

        <div className="relative z-20 px-4 pt-[42svh] md:max-w-[min(36rem,44vw)] md:px-16 md:pt-24">
          <div className="grid md:mt-6">
            {themes.map((t, k) => (
              <p key={t.id} ref={(el) => (fades.current[k][0] = el)} aria-hidden={k !== themeIndex} className="col-start-1 row-start-1 font-mono text-xs font-medium tracking-[0.25em] uppercase">
                Mẫu bao · {t.region}
                <span className="md:hidden"> · {k + 1}/{N}</span>
              </p>
            ))}
          </div>
          <h2 className="grid font-display text-[clamp(2.5rem,4.6vw,5.25rem)] leading-[0.95] font-extrabold tracking-tight md:mt-4">
            <span className="sr-only">{themes[themeIndex].name}</span>
            {themes.map((t, k) => (
              <span key={t.id} aria-hidden="true" className="col-start-1 row-start-1 overflow-clip pt-[0.24em] pb-[0.1em]">
                {WORDS[k].map(({ chars, start }) => (
                  <Fragment key={start}>
                    <span className="inline-block whitespace-nowrap">
                      {chars.map((ch, ci) => (
                        <span key={ci} ref={(el) => (letters.current[k][start + ci] = el)} className="inline-block opacity-0">
                          {ch}
                        </span>
                      ))}
                    </span>{' '}
                  </Fragment>
                ))}
              </span>
            ))}
          </h2>
          {/* Mỗi khối một lưới chồng N mẫu; render() giữ tối đa một lớp hiện tại một thời điểm */}
          <div aria-live="polite">
            {PIECES.map((Piece, r) => (
              <div key={r} className="grid">
                {themes.map((t, k) => (
                  <div key={t.id} ref={(el) => (fades.current[k][r + 2] = el)} aria-hidden={k !== themeIndex} className="col-start-1 row-start-1">
                    <Piece theme={t} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Góc dưới xếp dọc: gợi ý → (16px) nút → (24px) thanh mẫu căn giữa, không bao giờ chồng nhau */}
        <div ref={bar} className="absolute inset-x-4 bottom-4 z-30 flex flex-col items-center gap-6 md:bottom-6">
          <div className="flex flex-col items-center gap-4 md:items-start md:self-start md:pl-12">
            <p ref={hint} aria-hidden="true" className="hidden font-mono text-xs font-medium tracking-[0.2em] transition-opacity duration-300 lg:block">
              CUỘN TIẾP, MẪU SAU ĐANG RÓT VÀO ↓
            </p>
            {CTA}
          </div>
          <Pills themeIndex={themeIndex} onPick={pick} busy={busy} />
        </div>
      </div>
      {/* Sóng màu section trên phải nằm đè lên khối ghim ở đầu section */}
      <Wave color="var(--prev-bg)" />
    </Section>
  )
}

// prefers-reduced-motion: không ghim; 4 mẫu là 4 khối màu xếp dọc, chữ hiện dần khi khối tới giữa màn hình.
function Stacked() {
  const themeIndex = useStore((s) => s.themeIndex)
  const blocks = useRef([])

  useEffect(() => {
    const triggers = blocks.current.map((el, i) =>
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 55%',
        refreshPriority: -1,
        onToggle: (self) => {
          const s = useStore.getState()
          if (self.isActive && !jump.active && s.themeIndex !== i) useStore.setState({ prevThemeIndex: s.themeIndex, themeIndex: i })
        },
      }),
    )
    themeNav.pick = (i) => scrollToY(window.scrollY + blocks.current[i].getBoundingClientRect().top)
    return () => {
      triggers.forEach((t) => t.kill())
      themeNav.pick = null
    }
  }, [])

  return (
    <Section id="chon-mau">
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-full md:w-1/2">
        <div className="sticky top-0 h-[42svh] md:h-svh">
          <div data-env-anchor {...envelopeKeyProps} className="env-hit pointer-events-auto absolute inset-x-[32%] inset-y-[8%] md:inset-x-[24%] md:inset-y-[14%]" />
        </div>
      </div>
      {themes.map((t, i) => (
        <div
          key={t.id}
          ref={(el) => (blocks.current[i] = el)}
          className="relative min-h-svh px-4 pt-[46svh] pb-24 md:px-16 md:pt-32"
          style={{ backgroundColor: t.pickBg, color: t.pickInk }}
        >
          <div className={`relative z-20 transition-opacity duration-500 md:max-w-[44%] ${i === themeIndex ? 'opacity-100' : 'opacity-40'}`}>
            <p className="font-mono text-xs font-medium tracking-[0.25em] uppercase">
              Mẫu bao · {t.region} · {pad(i + 1)} / {pad(N)}
            </p>
            <h2 className="mt-4 font-display text-5xl leading-[0.95] font-extrabold tracking-tight md:text-7xl">{t.upper}</h2>
            <Details theme={t} />
            <div className="mt-6">{CTA}</div>
          </div>
        </div>
      ))}
      <Wave color="var(--prev-bg)" />
    </Section>
  )
}

export default function PickDesign() {
  return reduce ? <Stacked /> : <Pinned />
}
