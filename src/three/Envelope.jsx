import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, RoundedBox } from '@react-three/drei'
import { BackSide, DoubleSide, FrontSide, MathUtils, Shape } from 'three'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import { loadCanvasFonts } from './patterns.js'
import { createBackTexture, createCardTexture, createLiningTexture, createEnvelopeTextures, repaintBackTexture, repaintCardTexture, repaintEnvelopeTextures } from './textures.js'
import { flipPose } from '../lib/pour.js'
import { envelopeState } from './envelopeState.js'
import { envelopeTarget, hoverOffset, screenToWorld } from './anchor.js'
import Sticker from './Sticker.jsx'
import Orbiters from './Orbiters.jsx'
import Burst from './Burst.jsx'
import { degPerPx, dragBy, isClick, release, spin, startDrag, stepSpin } from './spin.js'
import { tapEnvelope } from '../lib/themeNav.js'

const W = 1
const H = 2
const D = 0.05
// Nắp ngả ra sau ~112° quanh mép trên thân bao (0.9π từng dựng đứng như mái nhà)
const FLAP_OPEN = Math.PI * 0.62
const CARD_W = 0.86
const CARD_H = 1.4
const CARD_REST = (CARD_H - H) / 2 + 0.05
const CARD_OUT = 1.05
const FLIP_TIME = 0.6
const MAX_PITCH = (12 * Math.PI) / 180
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

const hovering = { on: false }

function setCursor(mode) {
  const root = document.documentElement.classList
  root.toggle('env-grab', mode === 'grab')
  root.toggle('env-grabbing', mode === 'grabbing')
  document.body.style.cursor = mode
}

function setHover(on) {
  if (on && envelopeState.fade < 0.5) return
  hovering.on = on
  if (!spin.dragging) setCursor(on ? 'grab' : '')
  useStore.setState({ envelopeHover: on })
}

// Nhấn giữ trên bao: di chuyển < 6px và nhả trong 250ms là bấm (đổi mẫu); xa hơn là kéo để xoay, nhả ra không đổi mẫu.
function onPointerDown(e, reducedMotion, follow) {
  const down = e.nativeEvent
  if (envelopeState.fade < 0.5 || down.button > 0 || down.target.closest?.(INTERACTIVE)) return
  e.stopPropagation()
  const origin = { x: (e.pointer.x + 1) / 2, y: (e.pointer.y + 1) / 2 }
  const k = degPerPx(down.pointerType)
  const body = document.body.style
  const userSelect = body.userSelect
  body.userSelect = 'none'
  let last = { x: down.clientX, y: down.clientY, t: down.timeStamp }
  let dragged = false

  const move = (ev) => {
    if (ev.pointerId !== down.pointerId) return
    if (!dragged && Math.hypot(ev.clientX - down.clientX, ev.clientY - down.clientY) >= 6) {
      dragged = true
      startDrag(spin)
      setCursor('grabbing')
      window.getSelection()?.removeAllRanges()
    }
    if (dragged) dragBy(spin, ev.clientX - last.x, ev.clientY - last.y, k, ev.timeStamp - last.t)
    last = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp }
  }
  const end = (ev) => {
    if (ev.pointerId !== down.pointerId) return
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerup', end)
    window.removeEventListener('pointercancel', end)
    body.userSelect = userSelect
    if (dragged) {
      // Dừng tay trước khi nhả thì không có quán tính
      if (ev.timeStamp - last.t > 100) spin.vy = 0
      release(spin, reducedMotion)
      setCursor(hovering.on ? 'grab' : '')
    } else if (ev.type === 'pointerup' && isClick(Math.hypot(ev.clientX - down.clientX, ev.clientY - down.clientY), ev.timeStamp - down.timeStamp)) {
      // Hero toả màu, #chon-mau cuộn tới mẫu sau, nơi khác đổi mẫu ngay
      tapEnvelope(follow.el?.closest('section')?.id, origin)
    }
  }
  window.addEventListener('pointermove', move)
  window.addEventListener('pointerup', end)
  window.addEventListener('pointercancel', end)
}

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
}

function repaintAll({ textures, card, back }, theme) {
  repaintEnvelopeTextures(textures, theme)
  repaintCardTexture(card, theme)
  repaintBackTexture(back, theme)
}

// Mỗi mẫu một bộ texture vẽ sẵn: đổi mẫu chỉ tráo tham chiếu, không vẽ lại canvas 2048×4096 + đẩy lại GPU giữa lúc lật (gây khựng)
const sets = []
const setFor = (i) => (sets[i] ??= { textures: createEnvelopeTextures(themes[i]), card: createCardTexture(themes[i]), back: createBackTexture(themes[i]), lining: createLiningTexture(themes[i]) })
const allTextures = (s) => [...Object.values(s.textures), s.card, s.back, s.lining]

// Bao chỉ nằm trong vùng neo [data-env-anchor] của section đang ở giữa màn hình; section không có neo thì bao mờ dần rồi ẩn.
function followAnchor(group, f, size, camera, delta, reducedMotion) {
  if (!group) return
  const target = envelopeTarget(size, { fov: camera.fov, z: camera.position.z })
  const el = target?.el ?? null
  if (el !== f.el) {
    f.el = el
    f.fly = 0
    f.snap = Boolean(el) && (f.fade < 0.05 || reducedMotion)
  }
  f.fly += delta
  if (target) {
    const { x, y, scale } = target
    if (f.snap) {
      group.position.set(x, y, 0)
      group.scale.setScalar(scale)
      f.snap = false
    } else {
      const k = f.fly < 1.2 ? 4 : 20
      group.position.set(MathUtils.damp(group.position.x, x, k, delta), MathUtils.damp(group.position.y, y, k, delta), 0)
      group.scale.setScalar(MathUtils.damp(group.scale.x, scale, k, delta))
    }
  }
  f.fade = reducedMotion ? (el ? 1 : 0) : MathUtils.damp(f.fade, el ? 1 : 0, 7, delta)
  if (f.fade < 0.002) f.fade = 0
  if (f.fade > 0.998) f.fade = 1
  envelopeState.fade = f.fade
  group.visible = f.fade > 0
  if (f.fade === f.shown) return
  f.shown = f.fade
  group.traverse((o) => {
    for (const m of [o.material].flat()) {
      if (!m) continue
      m.userData.baseOpacity ??= m.opacity
      m.userData.baseTransparent ??= m.transparent
      m.opacity = m.userData.baseOpacity * f.fade
      const transparent = m.userData.baseTransparent || f.fade < 1
      if (m.transparent !== transparent) {
        m.transparent = transparent
        m.needsUpdate = true
      }
    }
  })
}

export default function Envelope({ ref, reducedMotion = false, ...props }) {
  const themeIndex = useStore((s) => s.themeIndex)
  const [shown, setShown] = useState(themeIndex)
  const theme = themes[shown]
  const flipRef = useRef()
  const flip = useRef(1)
  const tilt = useRef([0, 0])
  const { textures, card, back, lining } = setFor(shown)
  const calm = useStore((s) => s.calm)
  const spinRef = useRef()
  const idle = useRef(1)
  const shape = useMemo(flapShape, [])
  const swayRef = useRef()
  const flapRef = useRef()
  const cardRef = useRef()
  const follow = useRef({ el: null, fade: 0, fly: 0, shown: -1 })
  const progress = useRef(0)
  const offsetRef = useRef()
  const offset = useRef([0, 0])
  const { size, camera, gl } = useThree()

  useEffect(() => {
    loadCanvasFonts().then(() => sets.forEach((s, i) => s && repaintAll(s, themes[i])))
    // Vẽ + đẩy lên GPU trước các mẫu còn lại sau khi trang ổn định, giãn từng mẫu để không dồn vào một frame
    const ids = themes.map((_, i) => setTimeout(() => allTextures(setFor(i)).forEach((t) => gl.initTexture(t)), 1500 + i * 300))
    return () => {
      ids.forEach(clearTimeout)
      sets.splice(0).forEach((s) => s && allTextures(s).forEach((t) => t.dispose()))
    }
  }, [gl])

  const shownRef = useRef(shown)
  shownRef.current = shown
  const scrubbing = useRef(false)

  // Mẫu bao sẽ hiện ở giữa cú lật đang chạy (null = theo mẫu toàn cục)
  const flipTo = useRef(null)

  useEffect(() => {
    // Trong #chon-mau góc lật + texture do tiến độ cuộn lái (envelopeState.scrub)
    if (envelopeState.scrub) return
    // Bao đã lật trước sang mẫu này (hero) thì không lật lần nữa
    if (themeIndex === shownRef.current || themeIndex === flipTo.current) return
    if (reducedMotion) setShown(themeIndex)
    else flip.current = 0
  }, [themeIndex, reducedMotion])

  useFrame(({ clock, pointer }, delta) => {
    followAnchor(ref.current, follow.current, size, camera, delta, reducedMotion)
    // Lớp phủ mở bao: bỏ qua scrub còn sót của #chon-mau (section ngay trên, chưa cuộn khuất hẳn) để bao lật đúng mẫu vừa hái
    const scrub = calm ? null : envelopeState.scrub
    if (envelopeState.flipTo !== null) {
      if (!scrub && envelopeState.flipTo !== shownRef.current) {
        flipTo.current = envelopeState.flipTo
        if (reducedMotion) setShown(flipTo.current)
        else flip.current = 0
      }
      envelopeState.flipTo = null
    }
    if (scrub) {
      // Góc lật bám thẳng t (không tween riêng); đổi texture lúc cạnh bao hướng camera (90°)
      const { e, angle, tilt } = flipPose(scrub.t)
      scrubbing.current = true
      flip.current = 1
      const want = e >= 0.5 ? scrub.next : scrub.cur
      if (want !== shownRef.current) setShown(want)
      flipRef.current.rotation.y = angle
      flipRef.current.rotation.z = tilt
      // Lật dọc do kéo được giữ sau khi thả; trong #chon-mau giới hạn ±12° để bao không nằm phẳng giữa cú lật
      spin.x = MathUtils.clamp(spin.x, -MAX_PITCH, MAX_PITCH)
    } else if (scrubbing.current) {
      scrubbing.current = false
      flipRef.current.rotation.set(0, 0, 0)
      const i = useStore.getState().themeIndex
      if (i !== shownRef.current) setShown(i)
    } else if (flip.current < 1) {
      const before = flip.current
      flip.current = Math.min(1, before + delta / FLIP_TIME)
      if (before < 0.5 && flip.current >= 0.5) {
        setShown(flipTo.current ?? useStore.getState().themeIndex)
        flipTo.current = null
      }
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
    stepSpin(spin, delta)
    if (calm) {
      // Lớp phủ mở bao: nhìn thẳng, bỏ góc kéo xoay và góc theo cuộn để mép miệng bao trùng mép cắt của thiệp
      spinRef.current.rotation.set(0, 0, 0)
      ref.current.rotation.set(0, 0, 0)
    } else spinRef.current.rotation.set(spin.x, spin.y, 0)
    if (!reducedMotion) {
      const t = clock.elapsedTime
      // Đang kéo / còn đang quay: tắt lắc lư và nghiêng theo chuột, thả ra bật lại dần
      idle.current = calm ? 0 : MathUtils.damp(idle.current, spin.mode === 'rest' || spin.mode === 'key' ? 1 : 0, 6, delta)
      tilt.current[0] = MathUtils.damp(tilt.current[0], pointer.x * 0.3, 4, delta)
      tilt.current[1] = MathUtils.damp(tilt.current[1], -pointer.y * 0.15, 4, delta)
      swayRef.current.rotation.y = (Math.sin(t * 0.6) * 0.2 + tilt.current[0]) * idle.current
      swayRef.current.rotation.x = (Math.sin(t * 0.45) * 0.06 + tilt.current[1]) * idle.current
      swayRef.current.rotation.z = opening ? Math.sin(t * 45) * 0.08 : 0
    }
  })

  return (
    <group ref={offsetRef}>
      <group ref={ref} {...props}>
        <Orbiters reducedMotion={reducedMotion} />
        <Float speed={reducedMotion ? 0 : 1.4} rotationIntensity={reducedMotion || calm ? 0 : 0.2} floatIntensity={reducedMotion || calm ? 0 : 0.4}>
          <group
            ref={swayRef}
            onPointerDown={(e) => onPointerDown(e, reducedMotion, follow.current)}
            onPointerOver={() => setHover(true)}
            onPointerOut={() => setHover(false)}
          >
            <group ref={spinRef}>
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
                <mesh position={[0, 0, -D / 2 - 0.0006]} rotation-y={Math.PI}>
                  <planeGeometry args={[W - 0.03, H - 0.03]} />
                  <meshStandardMaterial map={back} color={PAPER_TINT} roughness={0.8} envMapIntensity={PAPER_ENV} />
                </mesh>
                <mesh ref={cardRef} position={[0, CARD_REST, 0]}>
                  <planeGeometry args={[CARD_W, CARD_H]} />
                  <meshStandardMaterial map={card} roughness={0.85} side={DoubleSide} />
                </mesh>
                <group ref={flapRef} position={[0, H / 2 - 0.01, -D / 2 - 0.003]}>
                  {/* Mặt trong (áp vào thân khi đóng, +z) là lớp lót; mặt ngoài cùng màu bao */}
                  <mesh>
                    <shapeGeometry args={[shape]} />
                    <meshStandardMaterial map={lining} roughness={0.8} envMapIntensity={PAPER_ENV} side={FrontSide} />
                  </mesh>
                  <mesh>
                    <shapeGeometry args={[shape]} />
                    <meshStandardMaterial color={theme.envelope} roughness={0.75} envMapIntensity={PAPER_ENV} side={BackSide} />
                  </mesh>
                </group>
              </group>
            </group>
          </group>
        </Float>
        {!reducedMotion && <Burst />}
      </group>
    </group>
  )
}
