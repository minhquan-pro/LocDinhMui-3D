import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CanvasTexture, DoubleSide, SRGBColorSpace } from 'three'
import { useAnchor } from './useAnchor.js'
import { stepPendulum } from './physics.js'
import { loadCanvasFonts } from './patterns.js'

const W = 128
const H = 600

export function drawCouplet(ctx, words) {
  ctx.fillStyle = '#c8102e'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = '#e8b64c'
  ctx.lineWidth = 4
  ctx.strokeRect(8, 8, W - 16, H - 16)
  ctx.fillStyle = '#e8b64c'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '700 46px "Dancing Script", cursive'
  words.forEach((w, i) => ctx.fillText(w, W / 2, 80 + i * ((H - 160) / (words.length - 1))))
}

function useCoupletTexture(words) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H
    drawCouplet(canvas.getContext('2d'), words)
    const t = new CanvasTexture(canvas)
    t.colorSpace = SRGBColorSpace
    return t
  }, [words])
  useEffect(() => {
    loadCanvasFonts().then(() => {
      drawCouplet(texture.image.getContext('2d'), words)
      texture.needsUpdate = true
    })
    return () => texture.dispose()
  }, [texture, words])
  return texture
}

const LEFT = ['An', 'Khang', 'Thịnh', 'Vượng']
const RIGHT = ['Vạn', 'Sự', 'Như', 'Ý']

function Scroll({ anchor, words, phase, reducedMotion }) {
  const groupRef = useAnchor(anchor, -0.4)
  const pivot = useRef()
  const swing = useRef({ angle: 0, velocity: 0 })
  const texture = useCoupletTexture(words)

  useFrame(({ clock }, delta) => {
    if (reducedMotion) return
    const wind = Math.sin(clock.elapsedTime * 0.7 + phase) * 0.35
    swing.current = stepPendulum(swing.current, delta, wind, { stiffness: 6, damping: 1.8, maxAngle: 0.12 })
    pivot.current.rotation.z = swing.current.angle
  })

  return (
    <group ref={groupRef}>
      <group ref={pivot} position={[0, 0.8, 0]}>
        <mesh position={[0, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.42, 12]} />
          <meshStandardMaterial color="#5a2a12" roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.8, 0]}>
          <planeGeometry args={[0.34, 1.6]} />
          <meshStandardMaterial map={texture} roughness={0.8} side={DoubleSide} />
        </mesh>
      </group>
    </group>
  )
}

export default function Couplets({ reducedMotion }) {
  return (
    <>
      <Scroll anchor="couplet-left" words={LEFT} phase={0} reducedMotion={reducedMotion} />
      <Scroll anchor="couplet-right" words={RIGHT} phase={2.1} reducedMotion={reducedMotion} />
    </>
  )
}
