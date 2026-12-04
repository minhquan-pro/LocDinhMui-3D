import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, Object3D } from 'three'

const COMPARTMENTS = 8
const PER_COMPARTMENT = 6
const CANDY_COLORS = ['#fff6e0', '#f2c14e', '#e8505b', '#9ad48a', '#f59e42', '#ffd1dc', '#8b4513', '#ffffff']

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function candyLayout() {
  const rand = seeded(2027)
  const items = []
  for (let c = 0; c < COMPARTMENTS; c++) {
    const start = (c / COMPARTMENTS) * Math.PI * 2
    for (let i = 0; i < PER_COMPARTMENT; i++) {
      const a = start + 0.12 + rand() * ((Math.PI * 2) / COMPARTMENTS - 0.24)
      const r = 0.5 + rand() * 0.38
      items.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, color: CANDY_COLORS[c], s: 0.8 + rand() * 0.5 })
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    items.push({ x: Math.cos(a) * 0.14, z: Math.sin(a) * 0.14, color: '#c8161d', s: 1 })
  }
  return items
}

export default function CandyTray({ ref, children }) {
  const candiesRef = useRef()
  const items = useMemo(candyLayout, [])

  useLayoutEffect(() => {
    const dummy = new Object3D()
    const color = new Color()
    items.forEach((it, i) => {
      dummy.position.set(it.x, 0.12, it.z)
      dummy.scale.setScalar(it.s)
      dummy.rotation.set(it.x * 3, it.z * 3, 0)
      dummy.updateMatrix()
      candiesRef.current.setMatrixAt(i, dummy.matrix)
      candiesRef.current.setColorAt(i, color.set(it.color))
    })
    candiesRef.current.instanceMatrix.needsUpdate = true
    candiesRef.current.instanceColor.needsUpdate = true
  }, [items])

  return (
    <group ref={ref} position={[0, -4.5, 0]}>
      <mesh>
        <cylinderGeometry args={[1.1, 1.0, 0.14, COMPARTMENTS]} />
        <meshStandardMaterial color="#8b1414" roughness={0.3} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.08, 0.035, 8, 48]} />
        <meshStandardMaterial color="#e8b84a" roughness={0.25} metalness={1} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <cylinderGeometry args={[0.3, 0.3, 0.08, 24, 1, true]} />
        <meshStandardMaterial color="#e8b84a" roughness={0.25} metalness={1} side={2} />
      </mesh>
      {Array.from({ length: COMPARTMENTS }, (_, c) => {
        const a = (c / COMPARTMENTS) * Math.PI * 2
        return (
          <mesh key={c} position={[Math.cos(a) * 0.68, 0.1, Math.sin(a) * 0.68]} rotation={[0, -a, 0]}>
            <boxGeometry args={[0.76, 0.07, 0.025]} />
            <meshStandardMaterial color="#e8b84a" roughness={0.25} metalness={1} />
          </mesh>
        )
      })}
      <instancedMesh ref={candiesRef} args={[undefined, undefined, items.length]}>
        <icosahedronGeometry args={[0.065, 1]} />
        <meshStandardMaterial roughness={0.45} />
      </instancedMesh>
      {children}
    </group>
  )
}
