import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, MathUtils, RepeatWrapping, SRGBColorSpace } from 'three'
import { CHUNG_HEIGHT, LAT, TET_LENGTH, TET_RADIUS, cutPieces, drawCrossSection, drawLeaf, tetBands } from './leaf.js'

const textures = {}

function texture(key, size, paint) {
  if (textures[key]) return textures[key]
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  paint(canvas.getContext('2d'), size)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.wrapS = RepeatWrapping
  tex.wrapT = RepeatWrapping
  tex.anisotropy = 8
  textures[key] = tex
  return tex
}

function useTextures() {
  return useMemo(
    () => ({
      leaf: texture('leaf', 512, (ctx, s) => drawLeaf(ctx, s, s)),
      square: texture('square', 256, (ctx, s) => drawCrossSection(ctx, s, s, 'square')),
      round: texture('round', 256, (ctx, s) => drawCrossSection(ctx, s, s, 'round')),
    }),
    [],
  )
}

const H = CHUNG_HEIGHT
const HALF = 0.5
const STRIP = 0.045
const THICK = 0.012
const SEG = TET_LENGTH / 4
const BANDS = tetBands(6, TET_LENGTH)

function Lat({ position, args }) {
  return (
    <mesh position={position}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={LAT} roughness={0.85} />
    </mesh>
  )
}

function ChungPiece({ rotationY, tex, knot, pieceRef, boxRef, faceRef }) {
  const top = H / 2 + THICK / 2
  const side = HALF + THICK / 2
  return (
    <group rotation-y={rotationY}>
      <group ref={pieceRef}>
        <RoundedBox ref={boxRef} args={[HALF, H, HALF]} position={[HALF / 2, 0, HALF / 2]} radius={0.03} smoothness={3}>
          <meshStandardMaterial map={tex.leaf} roughness={0.6} />
        </RoundedBox>
        <group ref={faceRef}>
          <mesh position={[-0.001, 0, HALF / 2]} rotation-y={-Math.PI / 2}>
            <planeGeometry args={[HALF, H]} />
            <meshStandardMaterial map={tex.square} roughness={0.9} />
          </mesh>
          <mesh position={[HALF / 2, 0, -0.001]} rotation-y={Math.PI} scale-x={-1}>
            <planeGeometry args={[HALF, H]} />
            <meshStandardMaterial map={tex.square} roughness={0.9} />
          </mesh>
        </group>
        <Lat position={[HALF / 2, top, 0.15]} args={[HALF, THICK, STRIP]} />
        <Lat position={[side, 0, 0.15]} args={[THICK, H, STRIP]} />
        <Lat position={[0.15, top + 0.001, HALF / 2]} args={[STRIP, THICK, HALF]} />
        <Lat position={[0.15, 0, side]} args={[STRIP, H, THICK]} />
        {knot && (
          <group position={[0.15, top + 0.02, 0.15]}>
            <mesh rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.035, 0.012, 8, 20]} />
              <meshStandardMaterial color={LAT} roughness={0.85} />
            </mesh>
            <Lat position={[0.06, -0.01, 0.03]} args={[0.08, THICK, 0.03]} />
          </group>
        )}
      </group>
    </group>
  )
}

function Chung({ tex, t }) {
  const pieces = useRef([])
  const boxes = useRef([])
  const faces = useRef([])
  const whole = useRef()

  useFrame(() => {
    const layout = cutPieces('chung', t.current)
    const split = t.current > 0.02
    whole.current.visible = !split
    layout.forEach(({ gap }, i) => {
      pieces.current[i].position.set(gap, t.current * 0.06, gap)
      boxes.current[i].visible = split
      faces.current[i].visible = split
    })
  })

  return (
    <group>
      <RoundedBox ref={whole} args={[1, H, 1]} radius={0.04} smoothness={4}>
        <meshStandardMaterial map={tex.leaf} roughness={0.6} />
      </RoundedBox>
      {cutPieces('chung', 0).map(({ rotationY }, i) => (
        <ChungPiece
          key={i}
          rotationY={rotationY}
          tex={tex}
          knot={i === 0}
          pieceRef={(el) => (pieces.current[i] = el)}
          boxRef={(el) => (boxes.current[i] = el)}
          faceRef={(el) => (faces.current[i] = el)}
        />
      ))}
    </group>
  )
}

function Cap({ x, side, map }) {
  return (
    <mesh position-x={x} rotation-y={(side * Math.PI) / 2}>
      <circleGeometry args={[TET_RADIUS, 32]} />
      <meshStandardMaterial map={map} roughness={0.8} />
    </mesh>
  )
}

function Tet({ tex, t }) {
  const slices = useRef([])
  const bandsBySlice = useMemo(
    () => [0, 1, 2, 3].map((i) => BANDS.filter((x) => Math.floor((x + TET_LENGTH / 2) / SEG) === i).map((x) => x - (i - 1.5) * SEG)),
    [],
  )

  useFrame(() => {
    cutPieces('tet', t.current).forEach(({ x }, i) => {
      slices.current[i].position.x = x
      slices.current[i].position.y = t.current * 0.04 * (i % 2 ? 1 : -1)
    })
  })

  return (
    <group>
      {bandsBySlice.map((bands, i) => (
        <group key={i} ref={(el) => (slices.current[i] = el)}>
          <mesh rotation-z={Math.PI / 2}>
            <cylinderGeometry args={[TET_RADIUS, TET_RADIUS, SEG, 32, 1, true]} />
            <meshStandardMaterial map={tex.leaf} roughness={0.6} side={2} />
          </mesh>
          <Cap x={-SEG / 2} side={-1} map={i === 0 ? tex.leaf : tex.round} />
          <Cap x={SEG / 2} side={1} map={i === 3 ? tex.leaf : tex.round} />
          {bands.map((x) => (
            <mesh key={x} position-x={x} rotation-y={Math.PI / 2}>
              <torusGeometry args={[TET_RADIUS + 0.004, 0.014, 8, 40]} />
              <meshStandardMaterial color={LAT} roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

export default function BanhChung({ variant = 'chung', cut = false, ...props }) {
  const tex = useTextures()
  const t = useRef(cut ? 1 : 0)

  useFrame((_, delta) => {
    t.current = MathUtils.damp(t.current, cut ? 1 : 0, 6, Math.min(delta, 1 / 30))
  })

  return <group {...props}>{variant === 'tet' ? <Tet tex={tex} t={t} /> : <Chung tex={tex} t={t} />}</group>
}
