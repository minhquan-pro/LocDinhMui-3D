import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import BanhChung from './BanhChung.jsx'
import { useAnchor } from './useAnchor.js'

export default function GalleryBanh({ anchor: name = 'gallery-banh', size = 0.8, mobile, reducedMotion }) {
  const anchor = useAnchor(name)
  const spin = useRef()
  useFrame((_, dt) => {
    if (!reducedMotion && spin.current) spin.current.rotation.y += dt * 0.5
  })
  return (
    <group ref={anchor}>
      <group ref={spin} scale={mobile ? size * 0.56 : size} rotation={[0.35, 0.6, 0]}>
        <BanhChung />
      </group>
    </group>
  )
}
