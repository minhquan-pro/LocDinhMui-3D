import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Vector2, Vector3 } from 'three'
import { useAnchor } from './useAnchor.js'
import { stepPendulum } from './physics.js'

const GOLD = { color: '#e8b64c', roughness: 0.3, metalness: 1 }

function lanternProfile() {
  const pts = []
  for (let i = 0; i <= 12; i++) {
    const t = i / 12
    pts.push(new Vector2(0.06 + Math.sin(t * Math.PI) * 0.2, -t * 0.42))
  }
  return pts
}

function OneLantern({ x, length, phase, reducedMotion, scroll }) {
  const pivot = useRef()
  const swing = useRef({ angle: 0, velocity: 0 })
  const lastPointer = useRef(0)
  const profile = useMemo(lanternProfile, [])
  const world = useMemo(() => new Vector3(), [])

  useFrame((state, delta) => {
    if (reducedMotion) return
    const px = state.pointer.x
    const pointerSpeed = (px - lastPointer.current) / Math.max(delta, 1e-3)
    lastPointer.current = px
    pivot.current.getWorldPosition(world)
    const pointerX = (px * state.viewport.width) / 2
    const pointerY = (state.pointer.y * state.viewport.height) / 2
    const near = Math.hypot(pointerX - world.x, pointerY - (world.y - length)) < 0.5
    const wind = Math.sin(state.clock.elapsedTime * 0.9 + phase) * 0.8
    const force = wind + scroll.current * 0.004 + (near ? pointerSpeed * 1.2 : 0)
    swing.current = stepPendulum(swing.current, delta, force, { stiffness: 9, damping: 1.4, maxAngle: 0.5 })
    pivot.current.rotation.z = swing.current.angle
  })

  return (
    <group ref={pivot} position={[x, 0, 0]}>
      <mesh position={[0, -length / 2, 0]}>
        <cylinderGeometry args={[0.006, 0.006, length, 4]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>
      <group position={[0, -length, 0]}>
        <mesh position={[0, -0.02, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.04, 16]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, -0.04, 0]}>
          <latheGeometry args={[profile, 24]} />
          <meshStandardMaterial color="#d00000" emissive="#ff2a00" emissiveIntensity={0.35} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.48, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.04, 16]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, -0.62, 0]}>
          <coneGeometry args={[0.035, 0.24, 8, 1, true]} />
          <meshStandardMaterial color="#e8b64c" roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}

export default function Lanterns({ anchor, reducedMotion }) {
  const groupRef = useAnchor(anchor, -0.8)
  const scroll = useRef(0)
  const lastY = useRef(typeof window === 'undefined' ? 0 : window.scrollY)

  useFrame((_, delta) => {
    const y = window.scrollY
    scroll.current = (y - lastY.current) / Math.max(delta, 1e-3)
    lastY.current = y
  })

  return (
    <group ref={groupRef}>
      <OneLantern x={-0.3} length={0.55} phase={0} reducedMotion={reducedMotion} scroll={scroll} />
      <OneLantern x={0.22} length={0.9} phase={1.7} reducedMotion={reducedMotion} scroll={scroll} />
    </group>
  )
}
