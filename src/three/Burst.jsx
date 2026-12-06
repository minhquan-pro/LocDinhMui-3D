import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide } from 'three'
import { EXTRUDE, coinShape } from './Coins.jsx'
import { KINDS, petalGeometry } from './BlossomBranch.jsx'
import { spin } from './spin.js'

const COUNT = 10
const LIFE = 1.3
const GRAVITY = -5.5

// Vuốt nhanh làm bao lật nhiều vòng → vài đồng xu và cánh mai bắn ra rồi rơi (toạ độ theo khung bao 1×2)
export default function Burst() {
  const coin = useMemo(coinShape, [])
  const petal = useMemo(petalGeometry, [])
  const refs = useRef([])
  const parts = useMemo(() => Array.from({ length: COUNT }, () => ({ p: [0, 0, 0], v: [0, 0, 0], r: [0, 0, 0], w: [0, 0, 0] })), [])
  const seen = useRef(spin.burst)
  const age = useRef(LIFE)

  useFrame((_, delta) => {
    if (spin.burst !== seen.current) {
      seen.current = spin.burst
      age.current = 0
      const dir = Math.sign(spin.target - spin.from) || 1
      for (const q of parts) {
        const a = Math.random() * Math.PI * 2
        const speed = 1.6 + Math.random() * 1.8
        q.p[0] = (Math.random() - 0.5) * 0.6
        q.p[1] = (Math.random() - 0.3) * 1.2
        q.p[2] = 0.15
        q.v[0] = Math.cos(a) * speed + dir * 0.8
        q.v[1] = Math.abs(Math.sin(a)) * speed + 1.2
        q.v[2] = 0.8 + Math.random()
        for (let k = 0; k < 3; k++) q.w[k] = (Math.random() - 0.5) * 14
      }
    }
    const live = age.current < LIFE
    if (live) age.current += delta
    const shrink = Math.max(0, Math.min(1, (LIFE - age.current) / 0.35))
    for (let i = 0; i < COUNT; i++) {
      const m = refs.current[i]
      if (!m) continue
      m.visible = live
      if (!live) continue
      const q = parts[i]
      q.v[1] += GRAVITY * delta
      for (let k = 0; k < 3; k++) {
        q.p[k] += q.v[k] * delta
        q.r[k] += q.w[k] * delta
      }
      m.position.set(q.p[0], q.p[1], q.p[2])
      m.rotation.set(q.r[0], q.r[1], q.r[2])
      m.scale.setScalar(shrink * (i % 2 ? 1.4 : 1.8))
    }
  })

  return Array.from({ length: COUNT }, (_, i) =>
    i % 2 ? (
      <mesh key={i} ref={(m) => (refs.current[i] = m)} geometry={petal} visible={false}>
        <meshStandardMaterial color={KINDS.mai.petal} roughness={0.55} side={DoubleSide} />
      </mesh>
    ) : (
      <mesh key={i} ref={(m) => (refs.current[i] = m)} visible={false}>
        <extrudeGeometry args={[coin, EXTRUDE]} />
        <meshStandardMaterial color="#e8b64c" roughness={0.35} metalness={0.6} />
      </mesh>
    ),
  )
}
