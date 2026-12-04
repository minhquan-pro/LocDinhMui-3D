import { useEffect, useRef } from 'react'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import { drawPattern, loadCanvasFonts } from '../three/patterns.js'

const W = 256
const H = 512

export default function FallbackEnvelope() {
  const canvasRef = useRef()
  const theme = themes[useStore((s) => s.themeIndex)]

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d')
    drawPattern(ctx, theme, W, H)
    loadCanvasFonts().then(() => drawPattern(ctx, theme, W, H))
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      role="img"
      aria-label={`Bao lì xì mẫu ${theme.name}`}
      className="pointer-events-none fixed top-1/2 left-1/2 z-10 h-[50svh] w-auto -translate-x-1/2 -translate-y-1/2 rotate-[-6deg] rounded-md shadow-2xl"
    />
  )
}
