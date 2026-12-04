import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, MathUtils } from 'three'
import { loadCanvasFonts, drawSticker } from './patterns.js'
import { createStickerTexture } from './textures.js'
import { envelopeState } from './envelopeState.js'

export default function Sticker({ reducedMotion, position, theme }) {
  const ref = useRef()
  const texture = useMemo(createStickerTexture, [])

  useEffect(() => {
    const paint = () => {
      drawSticker(texture.image.getContext('2d'), texture.image.width, theme)
      texture.needsUpdate = true
    }
    paint()
    loadCanvasFonts().then(paint)
  }, [texture, theme])

  useEffect(() => () => texture.dispose(), [texture])

  useFrame((_, delta) => {
    const s = MathUtils.damp(ref.current.scale.x, envelopeState.sticker, 8, delta)
    ref.current.scale.setScalar(s)
    ref.current.visible = s > 0.01
    if (!reducedMotion) ref.current.rotation.z -= delta * 0.5
  })

  return (
    <mesh ref={ref} position={position}>
      <circleGeometry args={[0.17, 48]} />
      <meshStandardMaterial map={texture} roughness={0.5} metalness={0.2} side={DoubleSide} />
    </mesh>
  )
}
