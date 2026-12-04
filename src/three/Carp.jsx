import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, Shape } from 'three'
import { useAnchor } from './useAnchor.js'
import { carpPose } from './carp.js'

const BODY = { color: '#f59a23', metalness: 0.35, roughness: 0.35 }
const HEAD = { color: '#e63b2e', metalness: 0.2, roughness: 0.4 }
const FIN = { ...HEAD, roughness: 0.5, metalness: 0, side: DoubleSide }
const PX_PER_UNIT = 52

function shape(points) {
  const s = new Shape()
  s.moveTo(...points[0])
  points.slice(1).forEach((p) => s.lineTo(...p))
  s.closePath()
  return s
}

export default function Carp({ reducedMotion }) {
  const anchor = useAnchor('lich-ca-chep')
  const motion = useRef()
  const tail = useRef()
  const fins = useMemo(
    () => ({
      tail: shape([[0, 0], [-0.42, 0.3], [-0.3, 0], [-0.42, -0.3]]),
      dorsal: shape([[-0.25, 0.16], [0.12, 0.17], [-0.05, 0.36], [-0.32, 0.27]]),
      side: shape([[0.12, -0.12], [-0.05, -0.3], [-0.12, -0.14]]),
    }),
    [],
  )

  useFrame(({ clock, camera, size }) => {
    const unit = (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z) / size.height
    const t = clock.elapsedTime
    const pose = reducedMotion ? { x: 0, y: 0, rz: 0.35, s: 1 } : carpPose(t)
    motion.current.visible = pose.s > 0.001
    motion.current.position.set(pose.x * unit, pose.y * unit, 0)
    motion.current.rotation.z = Math.PI / 2 + pose.rz
    motion.current.scale.setScalar(Math.max(pose.s, 0.001) * PX_PER_UNIT * unit)
    tail.current.rotation.y = reducedMotion ? 0.3 : Math.sin(t * (pose.y > 20 ? 22 : 12)) * 0.6
  })

  return (
    <group ref={anchor}>
      <group ref={motion}>
        <mesh scale={[1, 0.4, 0.3]}>
          <sphereGeometry args={[0.5, 32, 20]} />
          <meshStandardMaterial {...BODY} />
        </mesh>
        <mesh position={[0.33, 0.02, 0]} scale={[1, 0.82, 0.7]}>
          <sphereGeometry args={[0.2, 24, 16]} />
          <meshStandardMaterial {...HEAD} />
        </mesh>
        {[0.12, -0.12].map((z) => (
          <mesh key={z} position={[0.42, 0.06, z]}>
            <sphereGeometry args={[0.032, 12, 8]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.2} />
          </mesh>
        ))}
        <mesh>
          <shapeGeometry args={[fins.dorsal]} />
          <meshStandardMaterial {...FIN} />
        </mesh>
        {[0.1, -0.1].map((z) => (
          <mesh key={z} position={[0, 0, z]}>
            <shapeGeometry args={[fins.side]} />
            <meshStandardMaterial {...FIN} />
          </mesh>
        ))}
        <group ref={tail} position={[-0.45, 0, 0]}>
          <mesh>
            <shapeGeometry args={[fins.tail]} />
            <meshStandardMaterial {...FIN} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
