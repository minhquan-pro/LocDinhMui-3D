import Section from '../components/Section.jsx'
import { useEffect, useState } from 'react'
import { getCountdown } from '../lib/countdown.js'

const units = [
  ['days', 'ngày'],
  ['hours', 'giờ'],
  ['minutes', 'phút'],
  ['seconds', 'giây'],
]

function useCountdown() {
  const [left, setLeft] = useState(() => getCountdown(Date.now()))
  useEffect(() => {
    if (left.done) return
    const id = setInterval(() => setLeft(getCountdown(Date.now())), 1000)
    return () => clearInterval(id)
  }, [left.done])
  return left
}

export default function Countdown() {
  const left = useCountdown()
  return (
    <Section id="dem-nguoc" className="flex min-h-svh flex-col items-center px-4 pt-40 text-center">
      <div data-anchor="couplet-left" aria-hidden="true" className="pointer-events-none absolute top-[24rem] left-[max(3%,calc(50%-36rem))] hidden size-8 md:block" />
      <div data-anchor="couplet-right" aria-hidden="true" className="pointer-events-none absolute top-[24rem] right-[max(3%,calc(50%-36rem))] hidden size-8 md:block" />
      <div className="relative z-20 md:max-w-[min(40rem,calc(100%-12rem))]">
        {left.done ? (
          <h2 className="font-display text-5xl font-extrabold tracking-tight md:text-7xl">Chúc mừng năm mới <span className="text-nhu">Đinh Mùi!</span></h2>
        ) : (
          <>
            <h2 className="font-display text-4xl font-extrabold tracking-tight md:text-6xl">Còn bao lâu nữa đến <span className="text-nhu">giao thừa?</span></h2>
            <dl className="mx-auto mt-8 grid max-w-xl grid-cols-4 gap-3 sm:gap-4">
              {units.map(([key, label]) => (
                <div key={key} className="flex min-w-[4.5rem] flex-col-reverse rounded-2xl border-2 border-(--accent-soft) bg-black/15 px-2 py-4 sm:px-3 sm:py-6">
                  <dt className="mt-1 font-mono text-xs font-medium tracking-[0.2em] text-nhu uppercase">{label}</dt>
                  <dd className="font-display text-4xl font-extrabold tabular-nums sm:text-6xl">
                    {String(left[key]).padStart(2, '0')}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 font-mono text-xs tracking-[0.2em] text-ink/80 uppercase">Giao thừa 0h ngày 6/2/2027 · giờ Việt Nam</p>
          </>
        )}
      </div>
      <div data-anchor="dem-nguoc-tray" aria-hidden="true" className="pointer-events-none relative h-[clamp(14rem,34svh,20rem)] w-full" />
    </Section>
  )
}
