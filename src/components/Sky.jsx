import { useEffect, useRef } from 'react'
import { spawnConfetti, spawnShow, tickSky } from '../lib/particles.js'
import { playBoom, unlockBoom } from '../lib/boom.js'
import { useStore } from '../store.js'
import { themes } from '../themes.js'

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Pháo giấy mang màu mẫu bao đang chọn
function confettiColors() {
  const t = themes[useStore.getState().themeIndex]
  return [t.envelope, t.envelopeInk, t.petal, t.gold, '#fff4e0']
}

function draw(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.min(1, (p.life / p.maxLife) * 1.5)
    ctx.fillStyle = p.color
    if (p.kind === 'spark') {
      ctx.globalCompositeOperation = 'lighter'
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
    } else {
      ctx.globalCompositeOperation = 'source-over'
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      ctx.restore()
    }
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

// show: mỗi lần burst bắn kèm 3 quả pháo hoa (mặc định theo ambient)
export default function Sky({ burst, originRef, mobile = false, ambient = true, show = ambient, sound = false, colors }) {
  const canvasRef = useRef()
  const sky = useRef({ particles: [], timer: 0.4 })
  const running = useRef(false)
  const wake = useRef(() => {})

  useEffect(() => {
    if (reducedMotion) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let frame = 0
    let last = 0
    let size = { width: 0, height: 0 }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      size = { width: canvas.clientWidth, height: canvas.clientHeight }
      canvas.width = size.width * dpr
      canvas.height = size.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const loop = (time) => {
      const dt = Math.min(0.05, (time - last) / 1000 || 0)
      last = time
      const before = sky.current.timer
      sky.current = tickSky(sky.current, dt, { running: running.current, rng: Math.random, mobile, width: size.width, height: Math.min(size.height, window.innerHeight) })
      if (sound && sky.current.timer > before) playBoom()
      ctx.clearRect(0, 0, size.width, size.height)
      draw(ctx, sky.current.particles)
      frame = running.current || sky.current.particles.length ? requestAnimationFrame(loop) : 0
    }

    wake.current = () => {
      if (frame) return
      last = performance.now()
      frame = requestAnimationFrame(loop)
    }

    const observer = new IntersectionObserver(([entry]) => {
      running.current = ambient && entry.isIntersecting
      if (running.current) wake.current()
    })
    const resizeObserver = new ResizeObserver(resize)
    resize()
    observer.observe(canvas)
    resizeObserver.observe(canvas)

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resizeObserver.disconnect()
    }
  }, [mobile, ambient, sound])

  useEffect(() => {
    if (reducedMotion || !burst || !originRef.current) return
    const canvasBox = canvasRef.current.getBoundingClientRect()
    const box = originRef.current.getBoundingClientRect()
    const x = box.left + box.width / 2 - canvasBox.left
    const y = box.top + 8 - canvasBox.top
    const fire = show ? spawnShow(canvasBox.width, canvasBox.height, Math.random) : []
    sky.current = { ...sky.current, particles: sky.current.particles.concat(fire, spawnConfetti(x, y, Math.random, 80, colors ?? confettiColors())) }
    if (sound && fire.length) [0, 0.15, 0.32].forEach(playBoom)
    wake.current()
  }, [burst, originRef, show, sound])

  useEffect(() => {
    if (!sound) return
    const events = ['pointerdown', 'keydown']
    events.forEach((name) => window.addEventListener(name, unlockBoom))
    return () => events.forEach((name) => window.removeEventListener(name, unlockBoom))
  }, [sound])

  if (reducedMotion) return null
  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 size-full" />
}
