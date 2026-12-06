import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CanvasTexture, CatmullRomCurve3, LatheGeometry, MathUtils, TubeGeometry, Vector2, Vector3 } from 'three'
import { useAnchor } from './useAnchor.js'
import { goatState } from './goatState.js'

const WOOL = { color: '#fff6e8', roughness: 0.85, sheen: 0.6, sheenRoughness: 0.8, sheenColor: '#ffffff', envMapIntensity: 0.6 }
const WOOL_DARK = { ...WOOL, color: '#ecd8bb' }
const HOOF = { color: '#5a3a2e', roughness: 0.55, envMapIntensity: 0.5 }
const GOLD = { color: '#e8b64c', metalness: 0.8, roughness: 0.3 }
const RED = { color: '#c8102e', roughness: 0.65, envMapIntensity: 0.5 }
const PINK = { color: '#f7b3c0', roughness: 0.6 }
const EYE = { color: '#120d0b', roughness: 0.1 }
const SHINE = { color: '#ffffff', toneMapped: false }

const DEPTH = 0.3
const MARGIN = 1.2
const HALF = [0.6, 0.7]
const GROUND = -0.68
const TILT = MathUtils.degToRad(15)
const BASE_YAW = -0.5
const MAX_HEAD = MathUtils.degToRad(20)
const HEAD = [0, 0.93, 0.1]
const LEGS = [
  [-0.15, 0.13],
  [0.15, 0.13],
  [-0.15, -0.13],
  [0.15, -0.13],
]
const TUFT = [
  [0, 0.3, 0.02, 0.095],
  [-0.09, 0.28, 0.07, 0.075],
  [0.09, 0.28, 0.07, 0.075],
  [-0.05, 0.33, -0.07, 0.08],
  [0.06, 0.33, -0.06, 0.08],
  [0, 0.26, 0.15, 0.065],
  [0, 0.36, -0.01, 0.07],
]
const COINS = 6

const DROP = new LatheGeometry(
  Array.from({ length: 17 }, (_, i) => {
    const t = (i / 16) * Math.PI
    return new Vector2(Math.sin(t) * Math.sin(t / 2), -Math.cos(t))
  }),
  24,
)

function taperedTube(points, radius, taper) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
  const rings = 32
  const sides = 12
  const geo = new TubeGeometry(curve, rings, radius, sides, false)
  const pos = geo.attributes.position
  const v = new Vector3()
  const c = new Vector3()
  for (let i = 0; i <= rings; i++) {
    curve.getPointAt(i / rings, c)
    const k = 1 - taper * (i / rings)
    for (let j = 0; j <= sides; j++) {
      const idx = i * (sides + 1) + j
      v.fromBufferAttribute(pos, idx).sub(c).multiplyScalar(k).add(c)
      pos.setXYZ(idx, v.x, v.y, v.z)
    }
  }
  return geo
}

const HORNS = [-1, 1].map((s) =>
  taperedTube(
    [
      [0, 0, 0],
      [s * 0.04, 0.09, -0.03],
      [s * 0.09, 0.13, -0.11],
      [s * 0.13, 0.09, -0.18],
      [s * 0.14, 0.03, -0.2],
    ],
    0.045,
    0.75,
  ),
)

const MOUTH = new TubeGeometry(
  new CatmullRomCurve3(
    [
      [-0.045, 0.008, -0.006],
      [-0.022, -0.014, 0],
      [0, 0.004, 0.002],
      [0.022, -0.014, 0],
      [0.045, 0.008, -0.006],
    ].map((p) => new Vector3(...p)),
  ),
  24,
  0.0065,
  6,
  false,
)

const earAngle = (side) => -side * (Math.PI / 2 + 0.35)

function blobTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.5, 'rgba(255,255,255,0.55)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return new CanvasTexture(c)
}

export default function Goat({ anchor, reducedMotion, mobile }) {
  const groupRef = useAnchor(anchor, DEPTH)
  const clock = useThree((s) => s.clock)
  const blob = useMemo(blobTexture, [])
  const yawRef = useRef()
  const hopRef = useRef()
  const bodyRef = useRef()
  const headRef = useRef()
  const eyes = useRef([])
  const ears = useRef([])
  const coins = useRef([])
  const anim = useRef({ blinkAt: 2, blinkUntil: 0, hop: -9, shake: -9, burst: -9, vel: [], headY: 0 })

  useFrame(({ camera, size, pointer }, delta) => {
    const g = groupRef.current
    if (!g.visible) return
    const t = clock.elapsedTime
    const a = anim.current

    const halfH = Math.tan((camera.fov * Math.PI) / 360) * (camera.position.z - DEPTH)
    const halfW = halfH * (size.width / size.height)
    const s = Math.min(mobile ? 0.7 : 0.85, halfW / (HALF[0] * MARGIN))
    const maxX = halfW - HALF[0] * MARGIN * s
    g.scale.setScalar(s)
    g.position.x = MathUtils.clamp(g.position.x, -maxX, maxX)

    if (t > a.blinkAt) {
      a.blinkUntil = t + 0.12
      a.blinkAt = t + 2.5 + Math.random() * 2.5
    }
    const open = t < a.blinkUntil ? 0.1 : 1
    for (const eye of eyes.current) eye.scale.y = open

    if (reducedMotion) return

    bodyRef.current.scale.y = 0.95 * (1 + 0.02 * Math.sin((t * Math.PI * 2) / 3))

    const dx = pointer.x - g.position.x / halfW
    const dy = pointer.y - g.position.y / halfH
    const moved = pointer.x !== 0 || pointer.y !== 0
    const yaw = moved ? MathUtils.clamp(dx * 0.9, -0.6, 0.6) : BASE_YAW
    yawRef.current.rotation.y = MathUtils.damp(yawRef.current.rotation.y, yaw, 4, delta)

    const head = headRef.current
    const shakeT = t - a.shake
    const shake = shakeT < 0.6 ? Math.sin(shakeT * 28) * 0.3 * (1 - shakeT / 0.6) : 0
    const headY = moved ? MathUtils.clamp(dx * 0.5, -MAX_HEAD, MAX_HEAD) : 0
    const headX = moved ? MathUtils.clamp(-dy * 0.5, -MAX_HEAD, MAX_HEAD) : 0
    a.headY = MathUtils.damp(a.headY, headY, 6, delta)
    head.rotation.y = a.headY + shake
    head.rotation.x = MathUtils.damp(head.rotation.x, headX, 6, delta)
    head.rotation.z = MathUtils.damp(head.rotation.z, -headY * 0.4, 6, delta)

    const hopT = t - a.hop
    hopRef.current.position.y = Math.sin(MathUtils.clamp(hopT / 0.45, 0, 1) * Math.PI) * 0.12
    const wag = hopT < 0.7 ? Math.sin(hopT * 22) * 0.35 * (1 - hopT / 0.7) : 0
    ears.current.forEach((ear, i) => {
      const side = i ? 1 : -1
      ear.rotation.z = earAngle(side) + side * wag
    })

    const burstT = t - a.burst
    coins.current.forEach((coin, i) => {
      coin.visible = burstT < 1.2
      if (!coin.visible) return
      const [vx, vy, vz] = a.vel[i]
      coin.position.set(vx * burstT, HEAD[1] + 0.3 + vy * burstT - 1.75 * burstT * burstT, HEAD[2] + vz * burstT)
      coin.rotation.x = burstT * 9 + i
      coin.rotation.z = burstT * 5
    })
  })

  const hop = () => {
    document.body.style.cursor = 'pointer'
    goatState.greet?.()
    if (!reducedMotion && clock.elapsedTime - anim.current.hop > 0.6) anim.current.hop = clock.elapsedTime
  }
  const leave = () => {
    document.body.style.cursor = ''
  }
  const poke = (e) => {
    e.stopPropagation()
    goatState.greet?.()
    if (reducedMotion) return
    const a = anim.current
    a.shake = a.burst = clock.elapsedTime
    a.vel = Array.from({ length: COINS }, () => [(Math.random() - 0.5) * 1.4, 1.1 + Math.random() * 0.6, 0.2 + Math.random() * 0.5])
  }

  return (
    <group ref={groupRef}>
      <group rotation-x={TILT}>
        <group ref={yawRef} rotation-y={BASE_YAW} position-y={GROUND}>
          <pointLight position={[-1.2, 1.6, 1.4]} intensity={4} distance={3} color="#ffe2b8" />
          <pointLight position={[0.7, 1.5, -1.3]} intensity={6} distance={3} color="#fff1d6" />
          <mesh rotation-x={-Math.PI / 2} position-y={0.003} scale={[0.95, 0.8, 1]}>
            <planeGeometry />
            <meshBasicMaterial map={blob} color="#5a3a2e" transparent opacity={0.4} depthWrite={false} />
          </mesh>
          <group ref={hopRef} onPointerOver={hop} onPointerOut={leave} onClick={poke}>
            <mesh ref={bodyRef} position-y={0.42} scale={[1, 0.95, 1.1]}>
              <sphereGeometry args={[0.28, 32, 24]} />
              <meshPhysicalMaterial {...WOOL} />
            </mesh>
            {LEGS.map(([x, z], i) => (
              <group key={i} position={[x, 0, z]}>
                <mesh position-y={0.185}>
                  <capsuleGeometry args={[0.085, 0.2, 6, 16]} />
                  <meshPhysicalMaterial {...WOOL} />
                </mesh>
                <mesh position-y={0.025}>
                  <cylinderGeometry args={[0.088, 0.092, 0.05, 16]} />
                  <meshStandardMaterial {...HOOF} />
                </mesh>
              </group>
            ))}
            <mesh position={[0, 0.5, -0.33]}>
              <sphereGeometry args={[0.075, 16, 12]} />
              <meshPhysicalMaterial {...WOOL} />
            </mesh>
            <mesh position={[0, 0.66, 0.06]} rotation-x={Math.PI / 2 - 0.15} scale={[1, 1, 0.7]}>
              <torusGeometry args={[0.2, 0.055, 12, 32]} />
              <meshStandardMaterial {...RED} />
            </mesh>
            <group position={[0, 0.52, 0.285]} rotation-x={-0.15}>
              <mesh rotation-x={Math.PI / 2}>
                <cylinderGeometry args={[0.065, 0.065, 0.018, 24]} />
                <meshStandardMaterial {...GOLD} />
              </mesh>
              <mesh>
                <boxGeometry args={[0.026, 0.026, 0.022]} />
                <meshStandardMaterial {...RED} />
              </mesh>
            </group>

            <group ref={headRef} position={HEAD}>
              <mesh scale={[1, 0.92, 0.95]}>
                <sphereGeometry args={[0.34, 40, 32]} />
                <meshPhysicalMaterial {...WOOL} />
              </mesh>
              {TUFT.map(([x, y, z, r], i) => (
                <mesh key={i} position={[x, y, z]}>
                  <sphereGeometry args={[r, 16, 12]} />
                  <meshPhysicalMaterial {...WOOL} />
                </mesh>
              ))}
              {[-1, 1].map((side, i) => (
                <group key={side}>
                  <mesh geometry={HORNS[i]} position={[side * 0.15, 0.22, -0.05]}>
                    <meshStandardMaterial {...GOLD} />
                  </mesh>
                  <group
                    ref={(m) => m && (ears.current[i] = m)}
                    position={[side * 0.38, 0.04, -0.02]}
                    rotation-z={earAngle(side)}
                  >
                    <mesh geometry={DROP} scale={[0.07, 0.1, 0.035]}>
                      <meshPhysicalMaterial {...WOOL} />
                    </mesh>
                    <mesh geometry={DROP} position-z={0.02} scale={[0.05, 0.075, 0.02]}>
                      <meshStandardMaterial {...PINK} />
                    </mesh>
                  </group>
                  <group
                    ref={(m) => m && (eyes.current[i] = m)}
                    position={[side * 0.15, -0.05, 0.27]}
                    rotation={[-0.05, side * 0.42, 0]}
                  >
                    <mesh scale={[1, 1.1, 0.45]}>
                      <sphereGeometry args={[0.07, 24, 16]} />
                      <meshStandardMaterial {...EYE} />
                    </mesh>
                    <mesh position={[-0.02, 0.03, 0.026]}>
                      <sphereGeometry args={[0.021, 12, 8]} />
                      <meshBasicMaterial {...SHINE} />
                    </mesh>
                    <mesh position={[0.022, -0.022, 0.028]}>
                      <sphereGeometry args={[0.01, 8, 6]} />
                      <meshBasicMaterial {...SHINE} />
                    </mesh>
                  </group>
                  <mesh position={[side * 0.22, -0.15, 0.19]} rotation-y={side * 0.75} scale={[1, 0.7, 0.3]}>
                    <sphereGeometry args={[0.055, 16, 12]} />
                    <meshStandardMaterial color="#f4a6b8" transparent opacity={0.6} depthWrite={false} roughness={0.8} />
                  </mesh>
                </group>
              ))}
              <mesh position={[0, -0.1, 0.305]} scale={[1.3, 1, 1]}>
                <sphereGeometry args={[0.022, 12, 8]} />
                <meshStandardMaterial {...PINK} color="#ee8fa3" />
              </mesh>
              <mesh geometry={MOUTH} position={[0, -0.15, 0.283]}>
                <meshStandardMaterial color="#6b3a32" roughness={0.6} />
              </mesh>
              <mesh geometry={DROP} position={[0, -0.32, 0.17]} rotation-x={0.3} scale={[0.05, 0.075, 0.04]}>
                <meshPhysicalMaterial {...WOOL_DARK} />
              </mesh>
            </group>

            {Array.from({ length: COINS }, (_, i) => (
              <mesh key={i} ref={(m) => m && (coins.current[i] = m)} visible={false}>
                <cylinderGeometry args={[0.045, 0.045, 0.012, 16]} />
                <meshStandardMaterial {...GOLD} />
              </mesh>
            ))}
          </group>
        </group>
      </group>
    </group>
  )
}
