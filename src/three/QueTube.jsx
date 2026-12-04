import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide } from 'three'
import { useStore } from '../store.js'
import { useAnchor } from './useAnchor.js'

const BAMBOO = { color: '#c9a25e', roughness: 0.55 }
const NODE = { color: '#9c7536', roughness: 0.6 }
const STICK = { color: '#e9d3a3', roughness: 0.7 }
const TIP = { color: '#c8102e', roughness: 0.45 }
const SHAKE = 0.9
const RISE = 0.45

function Stick({ position = [0, 0, 0], rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <boxGeometry args={[0.06, 1.15, 0.014]} />
        <meshStandardMaterial {...STICK} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <boxGeometry args={[0.062, 0.12, 0.016]} />
        <meshStandardMaterial {...TIP} />
      </mesh>
    </group>
  )
}

export default function QueTube({ reducedMotion }) {
  const anchor = useAnchor('gieo-que-ong')
  const scaler = useRef()
  const tube = useRef()
  const chosen = useRef()
  const el = useRef(null)
  const toss = useRef({ seen: 0, start: -Infinity })
  const sticks = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const a = i * 2.4
        const r = 0.08 + (i % 4) * 0.045
        return { position: [Math.cos(a) * r, 0.4 + (i % 3) * 0.04, Math.sin(a) * r], rotation: [Math.sin(a) * 0.12, a, Math.cos(a) * 0.12] }
      }),
    [],
  )

  useFrame(({ clock, camera, size }) => {
    if (!el.current?.isConnected) el.current = document.querySelector('[data-anchor="gieo-que-ong"]')
    if (!el.current) return
    const unit = (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z) / size.height
    scaler.current.scale.setScalar((el.current.getBoundingClientRect().height / 2.1) * unit)

    const t = clock.elapsedTime
    const count = useStore.getState().queShake
    if (count !== toss.current.seen) toss.current = { seen: count, start: t }
    const since = reducedMotion ? Infinity : t - toss.current.start
    const shaking = since < SHAKE
    const k = shaking ? since / SHAKE : 1
    tube.current.rotation.z = shaking ? Math.sin(since * 42) * 0.22 * (1 - k) : 0
    tube.current.position.y = shaking ? Math.abs(Math.sin(since * 30)) * 0.05 * (1 - k) : 0
    const rise = count === 0 ? 0 : Math.min(1, Math.max(0, (since - SHAKE) / RISE))
    const ease = 1 - (1 - rise) ** 3
    chosen.current.visible = count > 0 && !shaking
    chosen.current.position.set(0.05 + ease * 0.18, 0.45 + ease * 0.75, 0.05)
    chosen.current.rotation.z = -ease * 0.35
  })

  return (
    <group ref={anchor}>
      <group ref={scaler}>
        <group rotation={[0.28, 0, 0]} position={[0, -0.35, 0]}>
          <group ref={tube}>
            <mesh>
              <cylinderGeometry args={[0.32, 0.3, 1.1, 32, 1, true]} />
              <meshStandardMaterial {...BAMBOO} side={DoubleSide} />
            </mesh>
            <mesh position={[0, -0.55, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.3, 32]} />
              <meshStandardMaterial {...NODE} />
            </mesh>
            {[-0.32, 0.22].map((y) => (
              <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.315, 0.022, 8, 40]} />
                <meshStandardMaterial {...NODE} />
              </mesh>
            ))}
            <mesh position={[0, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.32, 0.014, 6, 40]} />
              <meshStandardMaterial {...NODE} />
            </mesh>
            {sticks.map((s, i) => (
              <Stick key={i} {...s} />
            ))}
          </group>
          <group ref={chosen}>
            <Stick />
          </group>
        </group>
      </group>
    </group>
  )
}
