import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Color, DoubleSide, MathUtils, Object3D, Shape, ShapeGeometry } from 'three'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import { SECTION_IDS } from './poses.js'

const TOP = 3.2
const BOTTOM = -3.2
// #nam-dinh-mui: cánh mai vàng sáng, lác đác cánh đào hồng
const MAI = '#f2c14e'
const DAO = '#f4a6b8'
const isDao = (i) => i % 20 === 3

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
  const petal = themes[useStore((s) => s.themeIndex)].petal
  // Từ #chon-mau trở xuống cánh hoa mang hẳn màu mẫu bao đang chọn
  const afterPick = SECTION_IDS.indexOf(useStore((s) => s.activeSection)) > SECTION_IDS.indexOf('chon-mau')
  const ink = useStore((s) => s.pageInk)
  const meshRef = useRef()
  const geometry = useMemo(petalGeometry, [])
  const petals = useMemo(() => seedPetals(count), [count])
  const dummy = useMemo(() => new Object3D(), [])
  const { size, camera } = useThree()
  const tint = useMemo(() => new Color(), [])
  const current = useRef(null)
  const accent = useRef(null)
  const target = useMemo(() => new Color(), [])
  const targetAccent = useMemo(() => new Color(), [])

  // Cánh hoa theo --page-ink (pha 30% màu cánh của mẫu bao cho đỡ gắt), hòa màu cùng nhịp nền trang
  const paint = (mesh, delta, inYear, inPick) => {
    if (inYear) target.set(MAI)
    // #chon-mau: màu cánh sáng của mẫu (không pha mực trang, từng ra nâu sẫm)
    else if (afterPick || inPick) target.set(petal)
    else target.set(ink).lerp(tint.set(petal), 0.3)
    targetAccent.set(inYear ? DAO : target)
    if (!current.current) {
      current.current = target.clone()
      accent.current = targetAccent.clone()
    } else if (current.current.equals(target) && accent.current.equals(targetAccent)) return
    else {
      for (const [c, to] of [
        [current.current, target],
        [accent.current, targetAccent],
      ]) {
        c.lerp(to, 1 - Math.exp(-6 * delta))
        if (Math.abs(c.r - to.r) + Math.abs(c.g - to.g) + Math.abs(c.b - to.b) < 0.004) c.copy(to)
      }
    }
    for (let i = 0; i < count; i++) mesh.setColorAt(i, tint.copy(isDao(i) ? accent.current : current.current).multiplyScalar(petals[i].tint))
    mesh.instanceColor.needsUpdate = true
  }

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime
    const mesh = meshRef.current
    const inPick = cover('chon-mau', size.height) >= 0.5
    const inNight = cover('nhan-li-xi', size.height) >= 0.5
    const inYear = cover('nam-dinh-mui', size.height) >= 0.5
    paint(mesh, delta, inYear, inPick)
    const desktop = size.width >= 768
    const tanHalf = Math.tan((camera.fov * Math.PI) / 360)
    const halfW = tanHalf * (size.width / size.height)
    // Vùng chữ của #nam-dinh-mui (toạ độ chuẩn hoá −1..1): cánh hoa không rơi qua
    const shields = inYear ? [...document.querySelectorAll('#nam-dinh-mui [data-petal-shield]')].map((el) => el.getBoundingClientRect()) : []
    for (let i = 0; i < count; i++) {
      const p = petals[i]
      p.y -= p.speed * delta
      if (p.y < BOTTOM) {
        p.y = TOP
        p.x = (Math.random() - 0.5) * 9
      }
      const x = p.x + Math.sin(t * p.sway + p.phase) * 0.4
      const overText = desktop && x / (halfW * (camera.position.z - p.z)) < -0.1
      let overShield = false
      if (shields.length) {
        const d = camera.position.z - p.z
        const sx = ((x / (halfW * d) + 1) / 2) * size.width
        const sy = ((1 - p.y / (tanHalf * d)) / 2) * size.height
        overShield = shields.some((r) => sx > r.left - 24 && sx < r.right + 24 && sy > r.top - 24 && sy < r.bottom + 24)
      }
      const hide = useStore.getState().calm || (inPick && (i % 5 < 4 || overText)) || (inNight && i % 5 < 3) || (inYear && (i % 5 < 3 || overShield))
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
