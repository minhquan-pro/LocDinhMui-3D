import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, RoundedBox } from '@react-three/drei'
import { DoubleSide, MathUtils, Shape } from 'three'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import { loadCanvasFonts } from './patterns.js'
import { createCardTexture, createEnvelopeTextures, repaintCardTexture, repaintEnvelopeTextures } from './textures.js'
import { envelopeState } from './envelopeState.js'
import { hoverOffset, screenToWorld } from './anchor.js'
import Sticker from './Sticker.jsx'
import Orbiters from './Orbiters.jsx'

const W = 1
const H = 2
const D = 0.05
const FLAP_OPEN = Math.PI * 0.9
const CARD_W = 0.86
const CARD_H = 1.4
const CARD_REST = (CARD_H - H) / 2 + 0.05
const CARD_OUT = 1.05
const FLIP_TIME = 0.6
export const PAPER_ENV = 0.45
export const PAPER_TINT = '#cacaca'

function flapShape() {
  const s = new Shape()
  s.moveTo(-W / 2, 0)
  s.lineTo(W / 2, 0)
  s.lineTo(0, -W * 0.45)
  s.closePath()
  return s
}

const INTERACTIVE = 'a, button, input, select, textarea, label'

function handleClick(e) {
  if (e.nativeEvent.target.closest?.(INTERACTIVE)) return
  e.stopPropagation()
  useStore.getState().nextTheme({ x: (e.pointer.x + 1) / 2, y: (e.pointer.y + 1) / 2 })
}

function setHover(on) {
  document.body.style.cursor = on ? 'pointer' : ''
  useStore.setState({ envelopeHover: on })
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
}

function repaintAll(textures, card, theme) {
  repaintEnvelopeTextures(textures, theme)
  repaintCardTexture(card, theme)
}

export default function Envelope({ ref, reducedMotion = false, ...props }) {
  const themeIndex = useStore((s) => s.themeIndex)
  const [shown, setShown] = useState(themeIndex)
  const theme = themes[shown]
  const flipRef = useRef()
  const flip = useRef(1)
  const tilt = useRef([0, 0])
  const textures = useMemo(() => createEnvelopeTextures(themes[0]), [])
  const card = useMemo(() => createCardTexture(themes[0]), [])
  const shape = useMemo(flapShape, [])
  const swayRef = useRef()
  const flapRef = useRef()
  const cardRef = useRef()
  const materials = useRef([])
  const progress = useRef(0)
  const offsetRef = useRef()
  const offset = useRef([0, 0])
  const { size, camera } = useThree()

  useEffect(() => {
    repaintAll(textures, card, theme)
    loadCanvasFonts().then(() => repaintAll(textures, card, theme))
  }, [textures, card, theme])

  useEffect(
    () => () => {
      Object.values(textures).forEach((t) => t.dispose())
      card.dispose()
    },
    [textures, card],
  )

  useEffect(() => {
    if (reducedMotion) setShown(themeIndex)
    else flip.current = 0
  }, [themeIndex, reducedMotion])

  useEffect(() => {
    if (!reducedMotion) return
    const list = []
    swayRef.current.traverse((o) => o.material && list.push(o.material))
    list.forEach((m) => (m.transparent = true))
    materials.current = list
  }, [reducedMotion])

  useFrame(({ clock, pointer }, delta) => {
    if (flip.current < 1) {
      const before = flip.current
      flip.current = Math.min(1, before + delta / FLIP_TIME)
      if (before < 0.5 && flip.current >= 0.5) setShown(useStore.getState().themeIndex)
      const e = easeInOut(flip.current)
      flipRef.current.rotation.y = (e < 0.5 ? e : e - 1) * Math.PI
    }

    const el = reducedMotion ? null : envelopeState.hoverEl
    let desired = null
    const r = el?.getBoundingClientRect()
    if (r && ref.current && r.bottom > 0 && r.top < size.height) {
      const [wx, wy] = screenToWorld(
        { x: r.left + r.width * 0.72, y: r.top - 8 },
        size,
        { fov: camera.fov, z: camera.position.z },
      )
      desired = [wx - ref.current.position.x, wy - ref.current.position.y]
    }
    offset.current = hoverOffset(offset.current, desired, delta)
    offsetRef.current.position.set(offset.current[0], offset.current[1], 0)

    const { opened, opening } = useStore.getState()
    const target = Math.max(opened ? 1 : 0, envelopeState.open)
    progress.current = reducedMotion ? target : MathUtils.damp(progress.current, target, 5, delta)
    const p = progress.current
    flapRef.current.rotation.x = Math.min(1, p * 1.6) * FLAP_OPEN
    cardRef.current.position.y = CARD_REST + (opened ? 0 : (Math.max(0, p - 0.3) / 0.7) * CARD_OUT)
    for (const m of materials.current) m.opacity = envelopeState.fade
    if (!reducedMotion) {
      const t = clock.elapsedTime
      tilt.current = [MathUtils.damp(tilt.current[0], pointer.x * 0.3, 4, delta), MathUtils.damp(tilt.current[1], -pointer.y * 0.15, 4, delta)]
      swayRef.current.rotation.y = Math.sin(t * 0.6) * 0.2 + tilt.current[0]
      swayRef.current.rotation.x = Math.sin(t * 0.45) * 0.06 + tilt.current[1]
      swayRef.current.rotation.z = opening ? Math.sin(t * 45) * 0.08 : 0
    }
  })

  return (
    <group ref={offsetRef}>
      <group ref={ref} {...props}>
        <Orbiters reducedMotion={reducedMotion} />
        <Float speed={reducedMotion ? 0 : 1.4} rotationIntensity={reducedMotion ? 0 : 0.2} floatIntensity={reducedMotion ? 0 : 0.4}>
          <group
            ref={swayRef}
            onClick={handleClick}
            onPointerOver={() => setHover(true)}
            onPointerOut={() => setHover(false)}
          >
            <group ref={flipRef}>
              <Sticker reducedMotion={reducedMotion} theme={theme} position={[W / 2, H / 6, D / 2 + 0.02]} />
              <RoundedBox args={[W, H, D]} radius={0.018} smoothness={3}>
                <meshStandardMaterial color={theme.envelope} roughness={0.75} envMapIntensity={PAPER_ENV} />
              </RoundedBox>
              <mesh position={[0, 0, D / 2 + 0.0006]}>
                <planeGeometry args={[W - 0.03, H - 0.03]} />
                <meshStandardMaterial
                  map={textures.map}
                  metalnessMap={textures.metalnessMap}
                  roughnessMap={textures.roughnessMap}
                  bumpMap={textures.metalnessMap}
                  bumpScale={0.6}
                  color={PAPER_TINT}
                  metalness={0.7}
                  roughness={1}
                  envMapIntensity={PAPER_ENV}
                />
              </mesh>
              <mesh ref={cardRef} position={[0, CARD_REST, 0]}>
                <planeGeometry args={[CARD_W, CARD_H]} />
                <meshStandardMaterial map={card} roughness={0.85} side={DoubleSide} />
              </mesh>
              <group ref={flapRef} position={[0, H / 2 - 0.01, -D / 2 - 0.003]}>
                <mesh>
                  <shapeGeometry args={[shape]} />
                  <meshStandardMaterial color={theme.envelope} roughness={0.75} envMapIntensity={PAPER_ENV} side={DoubleSide} />
                </mesh>
              </group>
            </group>
          </group>
        </Float>
      </group>
    </group>
  )
}
