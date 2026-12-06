import { useEffect, useRef } from 'react'

const HOVERABLE = 'a, button, summary, [role="button"], label'

function enabled() {
  return (
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export default function Cursor() {
  const dotRef = useRef()
  const active = useRef(enabled())

  useEffect(() => {
    if (!active.current) return
    const dot = dotRef.current
    const target = { x: -100, y: -100 }
    const pos = { x: -100, y: -100 }
    let scale = 1
    let targetScale = 1
    let frame

    const move = (e) => {
      target.x = e.clientX
      target.y = e.clientY
      targetScale = e.target.closest?.(HOVERABLE) ? 3 : 1
    }
    const tick = () => {
      pos.x += (target.x - pos.x) * 0.25
      pos.y += (target.y - pos.y) * 0.25
      scale += (targetScale - scale) * 0.2
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%) scale(${scale})`
      frame = requestAnimationFrame(tick)
    }

    document.documentElement.classList.add('custom-cursor')
    window.addEventListener('pointermove', move, { passive: true })
    frame = requestAnimationFrame(tick)
    return () => {
      document.documentElement.classList.remove('custom-cursor')
      window.removeEventListener('pointermove', move)
      cancelAnimationFrame(frame)
    }
  }, [])

  if (!active.current) return null
  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[100] size-3 rounded-full border border-(--page-bg) bg-(--page-ink) mix-blend-normal"
    />
  )
}
