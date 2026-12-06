import { tapEnvelope } from '../lib/themeNav.js'
import { centerOf } from '../lib/screen.js'

// Kéo để xoay bao: trạng thái dùng chung (Envelope, Burst, phím tắt) — chỉ đổi trong handler/useFrame, không qua React state.
const TAU = Math.PI * 2
const DEG = Math.PI / 180
export const DRAG_PX = 6
export const CLICK_MS = 250
export const KEY_STEP = 30 * DEG
// Vận tốc thả (rad/s) trên mức này là "vuốt nhanh": lật nhiều vòng rồi dừng ở mặt trước
export const FLING = 20
const COAST_MIN = 0.05 // đủ nhỏ để quán tính tắt dần, không khựng
const DAMPING = 0.92
const K = 70
const C = 11

// x: lật dọc (giữ nguyên góc khi thả)
export const spin = { y: 0, x: 0, vy: 0, mode: 'rest', target: 0, from: 0, t: 0, time: 1, burst: 0, dragging: false }

// Kéo ngang qua bề rộng bao (~300–360px) là đủ một vòng 360°
export const degPerPx = (pointerType) => (pointerType === 'touch' ? 1.2 : 1) * DEG
export const isClick = (dist, ms) => dist < DRAG_PX && ms < CLICK_MS

// Mặt trước (bội số của 2π) cách y ít nhất `turns` vòng theo chiều dir
export function frontAhead(y, dir, turns) {
  const goal = y + dir * turns * TAU
  return (dir > 0 ? Math.ceil(goal / TAU) : Math.floor(goal / TAU)) * TAU
}

export function startDrag(s) {
  s.dragging = true
  s.mode = 'drag'
  s.vy = 0
}

export function dragBy(s, dx, dy, k, ms) {
  s.y += dx * k
  s.x += dy * k
  if (ms > 0) {
    // Làm mượt vận tốc tức thời để cú thả không bị giật theo một sự kiện lẻ
    const v = (dx * k) / (ms / 1000)
    s.vy = s.vy * 0.4 + v * 0.6
  }
}

export function release(s, reduced) {
  s.dragging = false
  // Thả ở góc nào giữ nguyên góc đó (cả lật dọc), chỉ bỏ các vòng thừa
  s.x -= Math.round(s.x / TAU) * TAU
  if (reduced) return settle(s)
  const speed = Math.abs(s.vy)
  if (speed > FLING) {
    const turns = Math.min(4, 1 + Math.floor(speed / FLING))
    s.mode = 'fling'
    s.from = s.y
    s.target = frontAhead(s.y, Math.sign(s.vy), turns)
    s.t = 0
    s.time = 0.5 + 0.3 * turns
    s.burst++
    return
  }
  s.mode = 'coast'
}

export function keyTurn(s, dir, reduced) {
  s.target = (s.mode === 'key' ? s.target : s.y) + dir * KEY_STEP
  s.mode = 'key'
  if (reduced) {
    s.y = s.target
    s.vy = 0
  }
}

function settle(s) {
  s.y -= Math.round(s.y / TAU) * TAU
  s.target = s.y
  s.vy = 0
  s.mode = 'rest'
}

export function stepSpin(s, rawDt) {
  if (s.dragging) return
  const dt = Math.min(rawDt, 1 / 30)
  if (s.mode === 'coast') {
    s.y += s.vy * dt
    s.vy *= DAMPING ** (dt * 60)
    if (Math.abs(s.vy) < COAST_MIN) settle(s)
  } else if (s.mode === 'fling') {
    s.t = Math.min(1, s.t + dt / s.time)
    s.y = s.from + (s.target - s.from) * (1 - (1 - s.t) ** 3)
    if (s.t === 1) settle(s)
  } else if (s.mode === 'key') {
    s.vy += (K * (s.target - s.y) - C * s.vy) * dt
    s.y += s.vy * dt
  }
}

// Vùng neo của bao trong DOM nhận focus: ←/→ xoay 30°, Enter/Space đổi mẫu (dùng chung ở hero, #chon-mau, #nhan-li-xi)
function onEnvelopeKey(e) {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault()
    keyTurn(spin, e.key === 'ArrowRight' ? 1 : -1, window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  } else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    tapEnvelope(e.currentTarget.closest('section')?.id, centerOf(e.currentTarget))
  }
}

export const envelopeKeyProps = {
  tabIndex: 0,
  role: 'button',
  'aria-label': 'Bao lì xì 3D: phím trái, phải để xoay; Enter để đổi mẫu',
  onKeyDown: onEnvelopeKey,
}
