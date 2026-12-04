import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Color, DoubleSide, MathUtils, Object3D, Shape, ShapeGeometry } from 'three'
import { useStore } from '../store.js'
import { themes } from '../themes.js'

const NIGHT = ['#ffc93c', '#ffb3c6']
const TOP = 3.2
const BOTTOM = -3.2

function petalGeometry() {
  const s = new Shape()
  s.moveTo(0, -0.06)
  s.quadraticCurveTo(0.055, -0.01, 0.03, 0.05)
  s.quadraticCurveTo(0, 0.07, -0.03, 0.05)
  s.quadraticCurveTo(-0.055, -0.01, 0, -0.06)
  return new ShapeGeometry(s, 6)
}

function cover(id, height) {
  const r = document.getElementById(id)?.getBoundingClientRect()
  return r ? Math.max(0, Math.min(r.bottom, height) - Math.max(r.top, 0)) / height : 0
}

function seedPetals(count) {
  return Array.from({ length: count }, () => ({
    tint: 0.8 + Math.random() * 0.2,
    x: (Math.random() - 0.5) * 9,
    y: BOTTOM + Math.random() * (TOP - BOTTOM),
    z: -3 + Math.random() * 4,
    speed: 0.15 + Math.random() * 0.3,
    sway: 0.2 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 2,
    scale: 0.7 + Math.random() * 0.8,
    shown: 1,
  }))
}

export default function Petals({ count }) {
  const color = themes[useStore((s) => s.themeIndex)].petal
  const meshRef = useRef()
  const geometry = useMemo(petalGeometry, [])
  const petals = useMemo(() => seedPetals(count), [count])
  const dummy = useMemo(() => new Object3D(), [])
  const { size, camera } = useThree()
  const painted = useRef('')
  const tint = useMemo(() => new Color(), [])

  const paint = (mesh, key) => {
    if (painted.current === key) return
    painted.current = key
    for (let i = 0; i < count; i++) {
      tint.set(key === 'night' ? NIGHT[i % 2] : key).multiplyScalar(petals[i].tint)
      mesh.setColorAt(i, tint)
    }
    mesh.instanceColor.needsUpdate = true
  }

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    const mesh = meshRef.current
    const inPick = cover('chon-mau', size.height) >= 0.5
    const inNight = cover('nhan-li-xi', size.height) >= 0.5
    paint(mesh, inNight ? 'night' : color)
    const desktop = size.width >= 768
    const halfW = Math.tan((camera.fov * Math.PI) / 360) * (size.width / size.height)
    for (let i = 0; i < count; i++) {
      const p = petals[i]
      p.y -= p.speed * delta
      if (p.y < BOTTOM) {
        p.y = TOP
        p.x = (Math.random() - 0.5) * 9
      }
      const x = p.x + Math.sin(t * p.sway + p.phase) * 0.4
      const overText = desktop && x / (halfW * (camera.position.z - p.z)) < -0.1
      const hide = (inPick && (i % 5 < 3 || overText)) || (inNight && i % 5 < 3)
      p.shown = MathUtils.damp(p.shown, hide ? 0 : 1, 6, delta)
      dummy.position.set(x, p.y, p.z)
      dummy.rotation.set(t * p.spin + p.phase, t * p.spin * 0.7, p.phase)
      dummy.scale.setScalar(p.scale * p.shown)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]} frustumCulled={false}>
      <meshStandardMaterial roughness={0.6} side={DoubleSide} />
    </instancedMesh>
  )
}
