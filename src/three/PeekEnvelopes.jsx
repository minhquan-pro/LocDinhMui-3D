import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import { loadCanvasFonts } from './patterns.js'
import { createPatternTexture, repaintPatternTexture } from './textures.js'
import { useAnchor } from './useAnchor.js'
import { PAPER_ENV, PAPER_TINT } from './Envelope.jsx'


function Peek({ anchor, step, rotation }) {
  const index = (useStore((s) => s.themeIndex) + step + themes.length) % themes.length
  const theme = themes[index]
  const ref = useAnchor(anchor, -0.4)
  const texture = useMemo(() => createPatternTexture(themes[0]), [])

  useEffect(() => {
    repaintPatternTexture(texture, theme)
    loadCanvasFonts().then(() => repaintPatternTexture(texture, theme))
  }, [texture, theme])

  useEffect(() => () => texture.dispose(), [texture])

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
        <RoundedBox args={[1, 2, 0.05]} radius={0.018} smoothness={3}>
          <meshStandardMaterial color={theme.envelope} roughness={0.75} envMapIntensity={PAPER_ENV} />
        </RoundedBox>
        <mesh position={[0, 0, 0.026]}>
          <planeGeometry args={[0.97, 1.97]} />
          <meshStandardMaterial map={texture} color={PAPER_TINT} roughness={0.8} envMapIntensity={PAPER_ENV} />
        </mesh>
      </group>
    </group>
  )
}

export default function PeekEnvelopes() {
  return (
    <>
      <Peek anchor="pick-prev" step={-1} rotation={[0.1, 0.5, 0.35]} />
      <Peek anchor="pick-next" step={1} rotation={[0.1, -0.5, -0.3]} />
    </>
  )
}
