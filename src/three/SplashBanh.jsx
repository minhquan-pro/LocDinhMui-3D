import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import BanhChung from './BanhChung.jsx'
import { CHUNG_HEIGHT } from './leaf.js'
import { BANH_SPOTS } from '../components/splash/layout.js'

function Bounce({ bounce, delay = 0, children, ...props }) {
  const ref = useRef()
  const start = useRef(null)
  useFrame(({ clock }) => {
    if (!bounce) return
    if (start.current === null) start.current = clock.elapsedTime + delay
    const t = clock.elapsedTime - start.current
    ref.current.position.y = t > 0 && t < 0.6 ? Math.sin((t / 0.6) * Math.PI) * 0.35 : 0
  })
  return (
    <group {...props}>
      <group ref={ref}>{children}</group>
    </group>
  )
}

function Layout({ mobile, cut, bounce }) {
  const { width, height } = useThree((s) => s.viewport)
  const spots = mobile ? BANH_SPOTS.mobile : BANH_SPOTS.desktop
  const at = ({ x, y }) => [(x - 0.5) * width, -height / 2 + y * height, 0]
  const h = CHUNG_HEIGHT

  if (mobile) {
    return (
      <Bounce bounce={bounce} position={at(spots.chung)} scale={0.95}>
        <BanhChung cut={cut} position-y={h / 2} rotation={[0, 0.6, 0]} />
      </Bounce>
    )
  }

  return (
    <>
      <group position={at(spots.chung)} scale={1.25}>
        <Bounce bounce={bounce}>
          <BanhChung position-y={h / 2} rotation-y={0.5} />
        </Bounce>
        <Bounce bounce={bounce} delay={0.08}>
          <BanhChung cut={cut} position={[0.04, h * 1.5 + 0.01, 0]} rotation-y={0.82} />
        </Bounce>
        <Bounce bounce={bounce} delay={0.16} position={[-1.02, 0.5, -0.25]} rotation={[0, 0.25, 1.22]}>
          <BanhChung />
        </Bounce>
      </group>
      <Bounce bounce={bounce} delay={0.1} position={at(spots.tet)} scale={1.25}>
        <BanhChung variant="tet" position-y={0.27} rotation-y={-0.35} />
      </Bounce>
    </>
  )
}

export default function SplashBanh({ mobile, cut, bounce }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true }}
      camera={{ position: [0, 1.1, 4.2], fov: 32 }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 5, 3]} intensity={2.2} />
      <hemisphereLight args={['#fff4e0', '#7a0f14', 0.9]} />
      <Layout mobile={mobile} cut={cut} bounce={bounce} />
    </Canvas>
  )
}
