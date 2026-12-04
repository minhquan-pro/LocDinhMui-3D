import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Color, DoubleSide, Object3D, Shape, ShapeGeometry, Vector3 } from 'three'
import { useAnchor } from './useAnchor.js'

export const KINDS = {
  mai: { petal: '#ffb703', center: '#c2410c', wood: '#4a2511' },
  dao: { petal: '#ffc2d1', center: '#c9184a', wood: '#4a2511' },
}

const MAIN = [
  [-0.9, -0.55, 0],
  [-0.45, -0.25, 0.05],
  [0, -0.1, 0],
  [0.45, 0.2, -0.05],
  [0.85, 0.5, 0],
]
const TWIG_A = [
  [-0.2, -0.17, 0],
  [-0.1, 0.15, 0.05],
  [0.05, 0.4, 0],
]
const TWIG_B = [
  [0.3, 0.1, 0],
  [0.55, -0.05, 0.05],
  [0.8, -0.1, 0],
]

const curve = (pts) => new CatmullRomCurve3(pts.map((p) => new Vector3(...p)))

export function petalGeometry() {
  const s = new Shape()
  s.moveTo(0, 0)
  s.quadraticCurveTo(0.05, 0.03, 0.035, 0.08)
  s.quadraticCurveTo(0, 0.1, -0.035, 0.08)
  s.quadraticCurveTo(-0.05, 0.03, 0, 0)
  return new ShapeGeometry(s, 5)
}

function flowerSpots(curves) {
  const [main, a, b] = curves
  return [
    [main, 0.2, 1],
    [main, 0.5, 1.2],
    [main, 0.75, 1],
    [main, 1, 1.1],
    [a, 1, 1],
    [b, 1, 0.9],
    [a, 0.5, 0.6],
  ].map(([c, t, s]) => [c.getPointAt(t), s])
}

export default function BlossomBranch({ kind = 'mai', anchor, depth = -0.6, scale = 1, reducedMotion }) {
  const groupRef = useAnchor(anchor, depth)
  const swayRef = useRef()
  const petalsRef = useRef()
  const centersRef = useRef()
  const colors = KINDS[kind]
  const curves = useMemo(() => [curve(MAIN), curve(TWIG_A), curve(TWIG_B)], [])
  const petal = useMemo(petalGeometry, [])
  const spots = useMemo(() => flowerSpots(curves), [curves])

  useLayoutEffect(() => {
    const dummy = new Object3D()
    const tint = new Color()
    let i = 0
    spots.forEach(([p, s], f) => {
      for (let k = 0; k < 5; k++) {
        dummy.position.copy(p)
        dummy.position.z += 0.02
        dummy.rotation.set(0, 0, (k / 5) * Math.PI * 2 + f)
        dummy.scale.setScalar(s)
        dummy.updateMatrix()
        petalsRef.current.setMatrixAt(i, dummy.matrix)
        petalsRef.current.setColorAt(i, tint.set(colors.petal).multiplyScalar(0.85 + (k % 3) * 0.07))
        i++
      }
      dummy.position.copy(p)
      dummy.position.z += 0.04
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(s)
      dummy.updateMatrix()
      centersRef.current.setMatrixAt(f, dummy.matrix)
    })
    petalsRef.current.instanceMatrix.needsUpdate = true
    petalsRef.current.instanceColor.needsUpdate = true
    centersRef.current.instanceMatrix.needsUpdate = true
  }, [spots, colors])

  useFrame(({ clock }) => {
    if (reducedMotion) return
    swayRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.8 + depth) * 0.035
  })

  return (
    <group ref={groupRef}>
      <group ref={swayRef} scale={scale}>
        {curves.map((c, i) => (
          <mesh key={i}>
            <tubeGeometry args={[c, 32, i === 0 ? 0.035 : 0.02, 6, false]} />
            <meshStandardMaterial color={colors.wood} roughness={0.9} />
          </mesh>
        ))}
        <instancedMesh ref={petalsRef} args={[petal, undefined, spots.length * 5]}>
          <meshStandardMaterial roughness={0.55} side={DoubleSide} />
        </instancedMesh>
        <instancedMesh ref={centersRef} args={[undefined, undefined, spots.length]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color={colors.center} roughness={0.5} />
        </instancedMesh>
      </group>
    </group>
  )
}
