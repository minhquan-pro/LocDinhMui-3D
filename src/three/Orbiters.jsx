import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, MathUtils } from 'three'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import { envelopeState } from './envelopeState.js'
import { EXTRUDE, coinShape } from './Coins.jsx'
import { KINDS, petalGeometry } from './BlossomBranch.jsx'

const DEEP_DAO = { petal: '#f2709a', center: '#a5103c' }
const WOOL = { color: '#fff6e8', roughness: 0.85 }
const HORN = { color: '#5a3a2e', roughness: 0.55 }

function Coin() {
  const shape = useMemo(coinShape, [])
  return (
    <mesh scale={1.6}>
      <extrudeGeometry args={[shape, EXTRUDE]} />
      <meshStandardMaterial color="#e8b64c" roughness={0.35} metalness={0.6} />
    </mesh>
  )
}

function Cloud() {
  return (
    <group>
      {[
        [-0.09, -0.01, 0, 0.07],
        [0, 0.03, 0, 0.095],
        [0.1, -0.01, 0, 0.065],
        [0.03, -0.04, 0.03, 0.07],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]}>
          <sphereGeometry args={[r, 20, 16]} />
          <meshStandardMaterial color="#fff4e0" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}

function Flower({ kind }) {
  const petal = useMemo(petalGeometry, [])
  const colors = kind === 'dao' ? DEEP_DAO : KINDS[kind]
  return (
    <group scale={1.8}>
      {Array.from({ length: 5 }, (_, k) => (
        <mesh key={k} geometry={petal} rotation={[0, 0, (k / 5) * Math.PI * 2]}>
          <meshStandardMaterial color={colors.petal} roughness={0.55} side={DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.015]}>
        <sphereGeometry args={[0.024, 10, 10]} />
        <meshStandardMaterial color={colors.center} roughness={0.5} />
      </mesh>
    </group>
  )
}

function MiniGoat() {
  return (
    <group>
      <mesh scale={[1.25, 1, 1]}>
        <sphereGeometry args={[0.1, 20, 16]} />
        <meshStandardMaterial {...WOOL} />
      </mesh>
      <mesh position={[0.12, 0.07, 0]}>
        <sphereGeometry args={[0.065, 20, 16]} />
        <meshStandardMaterial {...WOOL} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0.11, 0.14, s * 0.03]} rotation={[s * 0.4, 0, -0.5]}>
            <coneGeometry args={[0.016, 0.07, 10]} />
            <meshStandardMaterial {...HORN} />
          </mesh>
          <mesh position={[0.17, 0.08, s * 0.03]}>
            <sphereGeometry args={[0.01, 8, 8]} />
            <meshStandardMaterial color="#120d0b" roughness={0.1} />
          </mesh>
        </group>
      ))}
      {[-0.07, 0.07].map((x) =>
        [-0.04, 0.04].map((z) => (
          <mesh key={`${x}${z}`} position={[x, -0.1, z]}>
            <cylinderGeometry args={[0.014, 0.014, 0.07, 8]} />
            <meshStandardMaterial {...HORN} />
          </mesh>
        )),
      )}
    </group>
  )
}

function Grass() {
  return (
    <group>
      {[
        [-0.04, 0.12, -0.25, '#3e9e92'],
        [0, 0.17, 0, '#5bbf6a'],
        [0.045, 0.1, 0.3, '#3e9e92'],
      ].map(([x, h, rz, color], i) => (
        <mesh key={i} position={[x, h / 2 - 0.06, 0]} rotation={[0, 0, rz]}>
          <coneGeometry args={[0.022, h, 8]} />
          <meshStandardMaterial color={color} roughness={0.7} />
        </mesh>
      ))}
    </group>
  )
}

const Mai = () => <Flower kind="mai" />
const Dao = () => <Flower kind="dao" />

const SETS = {
  'do-phuc': [Coin, Cloud, Coin, Cloud, Coin],
  'vang-mai': [Mai, Mai, Mai, Mai],
  'hong-dao': [Dao, Dao, Dao, Dao],
  'de-dinh-mui': [MiniGoat, Grass, MiniGoat, Grass],
}

export default function Orbiters({ reducedMotion }) {
  const theme = themes[useStore((s) => s.themeIndex)]
  const groupRef = useRef()
  const items = useRef([])
  const set = SETS[theme.id]

  useFrame(({ clock }, delta) => {
    const group = groupRef.current
    const s = MathUtils.damp(group.scale.x, envelopeState.orbit, 6, delta)
    group.scale.setScalar(s)
    group.visible = s > 0.01
    if (!group.visible) return
    const t = reducedMotion ? 0 : clock.elapsedTime
    items.current.forEach((item, i) => {
      if (!item) return
      const a = t * 0.35 + (i / set.length) * Math.PI * 2
      item.position.set(Math.cos(a) * 0.95, Math.sin(a * 1.5 + i) * 0.8, Math.sin(a) * 0.55)
      item.rotation.set(Math.sin(t * 0.7 + i) * 0.4, Math.sin(t * 0.6 + i) * 0.9, Math.sin(t * 0.5 + i) * 0.3)
    })
  })

  return (
    <group ref={groupRef} scale={0}>
      {set.map((Item, i) => (
        <group key={`${theme.id}-${i}`} ref={(g) => (items.current[i] = g)}>
          <Item />
        </group>
      ))}
    </group>
  )
}
