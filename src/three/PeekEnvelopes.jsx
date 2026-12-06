import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import { loadCanvasFonts } from './patterns.js'
import { createPatternTexture, repaintPatternTexture } from './textures.js'
import { useAnchor } from './useAnchor.js'
import { PAPER_ENV, PAPER_TINT } from './Envelope.jsx'
import { envelopeState } from './envelopeState.js'
import { flipPose } from '../lib/pour.js'

// Mỗi mẫu một texture, vẽ sẵn một lần: đổi mẫu giữa lúc cuộn chỉ tráo tham chiếu, không vẽ lại canvas (từng gây khựng ~40ms)
const cache = []
const textureFor = (i) => (cache[i] ??= createPatternTexture(themes[i]))

// Trong #chon-mau hai bao nhỏ lật cùng nhịp bao chính (cùng flipPose), đổi mẫu lúc quay ngang nên không nhảy
function Peek({ anchor, step, rotation }) {
  const [base, setBase] = useState(() => useStore.getState().themeIndex)
  const baseRef = useRef(base)
  const flipRef = useRef()
  useFrame(() => {
    const scrub = envelopeState.scrub
    const f = scrub ? flipPose(scrub.t) : null
    const want = f ? (f.e >= 0.5 ? scrub.next : scrub.cur) : useStore.getState().themeIndex
    if (want !== baseRef.current) setBase((baseRef.current = want))
    flipRef.current.rotation.set(0, f ? f.angle : 0, f ? f.tilt : 0)
  })
  const index = (base + step + themes.length) % themes.length
  const theme = themes[index]
  const ref = useAnchor(anchor, -0.4)
  const texture = textureFor(index)

  const select = (e) => {
    e.stopPropagation()
    useStore.getState().setTheme(index)
  }

  return (
    <group ref={ref}>
      <group
        rotation={rotation}
        scale={0.6}
        onClick={select}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <group ref={flipRef}>
        <RoundedBox args={[1, 2, 0.05]} radius={0.018} smoothness={3}>
          <meshStandardMaterial color={theme.envelope} roughness={0.75} envMapIntensity={PAPER_ENV} />
        </RoundedBox>
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[0.97, 1.97]} />
          <meshStandardMaterial map={texture} color={PAPER_TINT} roughness={0.8} envMapIntensity={PAPER_ENV} />
        </mesh>
        </group>
      </group>
    </group>
  )
}

export default function PeekEnvelopes() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    // Vẽ + đẩy lên GPU trước cả 4 mẫu sau khi trang ổn định; vẽ lại khi font canvas tải xong
    const id = setTimeout(() => themes.forEach((_, i) => gl.initTexture(textureFor(i))), 1500)
    loadCanvasFonts().then(() => cache.forEach((t, i) => t && repaintPatternTexture(t, themes[i])))
    return () => {
      clearTimeout(id)
      cache.splice(0).forEach((t) => t?.dispose())
    }
  }, [gl])
  return (
    <>
      <Peek anchor="pick-prev" step={-1} rotation={[0.1, 0.5, 0.35]} />
      <Peek anchor="pick-next" step={1} rotation={[0.1, -0.5, -0.3]} />
    </>
  )
}
