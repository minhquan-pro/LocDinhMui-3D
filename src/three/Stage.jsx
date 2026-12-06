import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import Scene from './Scene.jsx'
import { CAMERA_Z, FOV } from './poses.js'

export default function Stage({ eventSource, mobile, reducedMotion }) {
  const maxDpr = mobile ? 1.5 : 2
  const [dpr, setDpr] = useState(maxDpr)

  return (
    <Canvas
      id="stage"
      eventSource={eventSource}
      eventPrefix="client"
      dpr={dpr}
      camera={{ position: [0, 0, CAMERA_Z], fov: FOV }}
      style={{ position: 'fixed', inset: 0, zIndex: 10, height: '100svh' }}
    >
      <PerformanceMonitor
        onDecline={() => setDpr(1)}
        onIncline={() => setDpr(maxDpr)}
        flipflops={3}
        onFallback={() => setDpr(1)}
      />
      <Scene reducedMotion={reducedMotion} mobile={mobile} />
    </Canvas>
  )
}
