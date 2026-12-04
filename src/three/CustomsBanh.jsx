import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import BanhChung from './BanhChung.jsx'
import { useAnchor } from './useAnchor.js'

export default function CustomsBanh({ mobile, reducedMotion }) {
  const anchor = useAnchor('customs-banh', 0.5)
  const spin = useRef()
  const plate = useRef(null)
  const speed = useRef(0)

  useFrame((_, delta) => {
    if (!plate.current?.isConnected) plate.current = document.getElementById('phong-tuc-banh')
    const active = Boolean(plate.current?.matches(':hover, :focus'))
    speed.current = MathUtils.damp(speed.current, reducedMotion ? 0 : active ? 3.2 : 0.6, 5, delta)
    spin.current.rotation.y += speed.current * delta
  })

  return (
    <group ref={anchor}>
      <group scale={mobile ? 0.32 : 0.38} rotation-x={0.45}>
        <group ref={spin}>
          <BanhChung rotation-y={0.6} />
        </group>
      </group>
    </group>
  )
}
