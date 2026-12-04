import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import BanhChung from './BanhChung.jsx'
import { useAnchor } from './useAnchor.js'

export default function GalleryBanh({ mobile, reducedMotion }) {
  const anchor = useAnchor('gallery-banh')
  const spin = useRef()
  useFrame((_, dt) => {
    if (!reducedMotion && spin.current) spin.current.rotation.y += dt * 0.5
  })
  return (
    <group ref={anchor}>
      <group ref={spin} scale={mobile ? 0.45 : 0.8} rotation={[0.35, 0.6, 0]}>
        <BanhChung />
      </group>
    </group>
  )
}
