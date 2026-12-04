import { useEffect, useMemo, useRef } from 'react'
import { DaoTree, MaiTree } from './Tree.jsx'
import { Lantern } from './Lantern.jsx'
import { CoupletScroll } from './CoupletScroll.jsx'
import { Shelf } from './Shelf.jsx'
import { Blossom } from './Blossom.jsx'
import { parallaxOffset, petalDrops } from './layout.js'

function layer(depth) {
  return { transform: `translate3d(calc(var(--px, 0) * ${depth * 28}px), calc(var(--py, 0) * ${depth * 18}px), 0)` }
}

function usePointerParallax(ref) {
  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)').matches
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!fine || reduce) return
    let frame = 0
    const onMove = (e) => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const [x, y] = parallaxOffset(e.clientX, e.clientY, window.innerWidth, window.innerHeight)
        ref.current?.style.setProperty('--px', x.toFixed(3))
        ref.current?.style.setProperty('--py', y.toFixed(3))
      })
    }
    window.addEventListener('pointermove', onMove)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
    }
  }, [ref])
}

function FallingPetals() {
  const drops = useMemo(() => petalDrops(7), [])
  return drops.map(({ left, kind, delay, duration, drift }, i) => (
    <svg
      key={i}
      viewBox="-12 -12 24 24"
      className="splash-petal absolute -top-8 size-5"
      style={{ left: `${left}%`, animationDelay: `${-delay}s`, animationDuration: `${duration}s`, '--drift': `${drift}px` }}
    >
      <Blossom x={0} y={0} rotate={i * 13} scale={0.7} bud={false} kind={kind} />
    </svg>
  ))
}

export default function SplashScene({ opened }) {
  const rootRef = useRef()
  usePointerParallax(rootRef)

  return (
    <div ref={rootRef} data-open={opened || undefined} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute inset-0">
        <div className="splash-fade absolute inset-0 hidden md:block" style={layer(0.2)}>
          <CoupletScroll text="Xuân an khang đức tài như ý" className="absolute top-[11svh] left-[1.6vw]" />
          <CoupletScroll text="Năm thịnh vượng phúc lộc đầy nhà" className="absolute top-[11svh] right-[1.6vw]" />
          <Lantern className="absolute -top-2 left-[9vw] w-[clamp(52px,4.6vw,80px)]" />
          <Lantern className="absolute -top-2 right-[9vw] w-[clamp(52px,4.6vw,80px)]" delay={-1.3} />
        </div>

        <div className="absolute inset-0 hidden md:block" style={layer(0.5)}>
          <div data-tree="dao" className="splash-tree absolute bottom-[3svh] left-[5vw] w-[19vw]">
            <DaoTree className="max-h-[80svh] w-full" />
          </div>
          <div data-tree="mai" className="splash-tree absolute right-[5vw] bottom-[3svh] w-[19vw]">
            <MaiTree className="max-h-[80svh] w-full" />
          </div>
        </div>

        <div data-tree="dao" className="splash-tree absolute -top-[2svh] -left-[6vw] w-[38vw] md:hidden">
          <DaoTree className="max-h-[25svh] w-full -scale-y-100" />
        </div>
        <div data-tree="mai" className="splash-tree absolute -top-[2svh] -right-[6vw] w-[38vw] md:hidden">
          <MaiTree className="max-h-[25svh] w-full -scale-y-100" />
        </div>

        <div className="splash-fade absolute inset-0 hidden md:block" style={layer(1)}>
          <Shelf />
        </div>
      </div>
      <div className="splash-fade motion-reduce:hidden">
        <FallingPetals />
      </div>
    </div>
  )
}
