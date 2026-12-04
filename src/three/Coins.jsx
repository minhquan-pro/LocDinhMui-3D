import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Path, Shape } from 'three'
import { useAnchor } from './useAnchor.js'

export function coinShape() {
  const s = new Shape()
  s.absarc(0, 0, 0.12, 0, Math.PI * 2, false)
  const hole = new Path()
  hole.moveTo(-0.035, -0.035)
  hole.lineTo(0.035, -0.035)
  hole.lineTo(0.035, 0.035)
  hole.lineTo(-0.035, 0.035)
  hole.closePath()
  s.holes.push(hole)
  return s
}

export const EXTRUDE = { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2, curveSegments: 24 }

export default function Coins({ anchor, count = 5, radius = 1.05, reducedMotion }) {
  const groupRef = useAnchor(anchor, 0)
  const coins = useRef([])
  const shape = useMemo(coinShape, [])

  useFrame(({ clock }) => {
    const t = reducedMotion ? 0 : clock.elapsedTime
    coins.current.forEach((coin, i) => {
      if (!coin) return
      const a = t * 0.35 + (i / count) * Math.PI * 2
      coin.position.set(Math.cos(a) * radius, Math.sin(a * 2 + i) * 0.35 + (i % 2 ? 0.4 : -0.4), Math.sin(a) * 0.6)
      coin.rotation.set(t * 0.9 + i, t * 1.3 + i * 0.7, 0)
    })
  })

  return (
    <group ref={groupRef}>
      {Array.from({ length: count }, (_, i) => (
        <mesh key={i} ref={(m) => (coins.current[i] = m)}>
          <extrudeGeometry args={[shape, EXTRUDE]} />
          <meshStandardMaterial color="#f2c14e" roughness={0.32} metalness={0.7} emissive="#9a6a08" emissiveIntensity={0.35} />
        </mesh>
      ))}
    </group>
  )
}
