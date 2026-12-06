import { useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Section from '../components/Section.jsx'
import SectionLabel from '../components/SectionLabel.jsx'
import ScrollColorText from '../components/ScrollColorText.jsx'
import GoatMeadow from '../components/goat/GoatMeadow.jsx'

gsap.registerPlugin(ScrollTrigger, useGSAP)

const STORY =
  'Dê hiền hòa, chẳng bao giờ vội; ở đâu có cỏ, ở đó có đàn dê no đủ. Dê sống theo bầy, đi đâu cũng có nhau, như nhà mình ngày Tết. Năm Đinh Mùi, cứ hiền như dê là lộc tự tìm đến.'

const S = { fill: 'none', stroke: '#5a3a2e', strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' }
const ICONS = {
  envelope: (
    <>
      <rect x="10" y="5" width="20" height="30" rx="2.5" {...S} fill="#c8102e" />
      <path d="M10 12l10 7 10-7" {...S} />
      <circle cx="20" cy="19" r="3.6" {...S} fill="#f2c14e" />
    </>
  ),
  calendar: (
    <>
      <rect x="6" y="9" width="28" height="26" rx="3" {...S} fill="#fff4e0" />
      <path d="M6 16h28V12a3 3 0 0 0-3-3H9a3 3 0 0 0-3 3z" {...S} fill="#c8102e" />
      <path d="M13 6v6M27 6v6" {...S} />
      <path d="M12 22h4M18 22h4M24 22h4M12 28h4M18 28h4" {...S} strokeWidth="2.2" />
    </>
  ),
  drop: (
    <>
      <path d="M20 5c6 9 11 15 11 21a11 11 0 0 1-22 0c0-6 5-12 11-21z" {...S} fill="#9cc9e3" />
      <path d="M15 26a5 5 0 0 0 4 5" {...S} stroke="#fff" strokeWidth="2.2" />
    </>
  ),
  goat: (
    <>
      <path d="M15 15c-5-7-12-2-8 4M25 15c5-7 12-2 8 4" {...S} stroke="#e8b64c" strokeWidth="3" />
      <ellipse cx="9" cy="22" rx="4.5" ry="2.4" transform="rotate(-20 9 22)" {...S} fill="#f4a6b8" />
      <ellipse cx="31" cy="22" rx="4.5" ry="2.4" transform="rotate(20 31 22)" {...S} fill="#f4a6b8" />
      <ellipse cx="20" cy="23" rx="9" ry="10" {...S} fill="#fff6e8" />
      <circle cx="16.5" cy="22" r="1.4" fill="#5a3a2e" />
      <circle cx="23.5" cy="22" r="1.4" fill="#5a3a2e" />
      <path d="M17.5 28c1.5 1 3.5 1 5 0" {...S} />
    </>
  ),
}

const STATS = [
  ['envelope', '06/02/2027', 'Mùng 1 Tết'],
  ['calendar', '354 ngày', 'Năm âm lịch, không tháng nhuận'],
  ['drop', 'Thiên Hà Thủy', 'Mệnh nạp âm của năm'],
  ['goat', 'Thứ 8', 'Trong 12 con giáp'],
]

// Gõ chữ trái → phải; chữ số chưa tới lượt thì lăn ngẫu nhiên
function typed(full, t) {
  const n = Math.floor(t * full.length)
  return full.slice(0, n) + full.slice(n, n + 2).replace(/\d/g, () => Math.floor(Math.random() * 10)).replace(/\D/g, '')
}

export default function YearOfGoat() {
  const statsRef = useRef()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const els = [...statsRef.current.querySelectorAll('[data-type]')]
        els.forEach((el) => (el.textContent = ''))
        const tl = gsap.timeline({ scrollTrigger: { trigger: statsRef.current, start: 'top 90%', once: true } })
        els.forEach((el, i) => {
          const full = el.dataset.type
          const p = { t: 0 }
          tl.to(p, { t: 1, duration: 0.3 + full.length * 0.04, ease: 'none', onUpdate: () => (el.textContent = typed(full, p.t)) }, i * 0.15)
        })
        return () => els.forEach((el) => (el.textContent = el.dataset.type))
      })
      return () => mm.revert()
    },
    { scope: statsRef },
  )

  return (
    <Section id="nam-dinh-mui" className="flex flex-col justify-center px-4 pt-20 pb-16 md:min-h-svh md:px-16 md:pt-24 md:pb-20">
      <div aria-hidden="true" className="paper-grain pointer-events-none absolute inset-0 z-0 opacity-60 mix-blend-multiply" />
      <div className="relative grid items-center gap-6 md:grid-cols-12 md:gap-10">
        <div data-petal-shield className="relative z-20 md:col-span-6">
          <SectionLabel index="01" label="NĂM ĐINH MÙI" />
          <h2 className="mt-4 font-display text-5xl font-extrabold tracking-tight md:text-7xl">Năm Đinh Mùi</h2>
          <ScrollColorText text={STORY} className="mt-6 max-w-2xl font-display text-2xl leading-snug font-semibold tracking-tight md:mt-8 md:text-4xl" />
        </div>
        <div className="md:col-span-6">
          <GoatMeadow />
        </div>
      </div>

      <dl ref={statsRef} data-petal-shield className="relative z-20 mt-8 grid grid-cols-2 gap-3 md:mt-10 md:grid-cols-4 md:gap-5">
        {STATS.map(([icon, value, label]) => (
          <div key={label} className="flex items-start gap-3 rounded-[6px] border-[1.5px] border-[#5a3a2e] bg-[#f6e7c1] p-3 shadow-[3px_3px_0_#5a3a2e] md:items-center md:p-5">
            <svg viewBox="0 0 40 40" aria-hidden="true" className="size-8 shrink-0 md:size-11">
              {ICONS[icon]}
            </svg>
            <div className="flex min-w-0 flex-col-reverse">
              <dt className="mt-1 font-mono text-[10px] leading-snug font-medium tracking-[0.12em] uppercase opacity-75 md:text-xs">{label}</dt>
              <dd className="relative font-display text-xl leading-tight font-extrabold tracking-tight md:text-3xl">
                <span aria-hidden="true" className="invisible">
                  {value}
                </span>
                <span data-type={value} className="absolute inset-0">
                  {value}
                </span>
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </Section>
  )
}
