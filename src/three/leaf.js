export const LEAF_DARK = '#2F6B2F'
export const LEAF_LIGHT = '#4E8B3A'
export const LAT = '#E9DDB5'
export const CHUNG_SIZE = 1
export const CHUNG_HEIGHT = 0.45
export const TET_LENGTH = 1.4
export const TET_RADIUS = 0.27

const NEP = '#F4EEDC'
const DAU = '#E6C34A'
const THIT = '#D98A8A'

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

export function drawLeaf(ctx, w, h, seed = 2027) {
  const rand = seeded(seed)
  const grad = ctx.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, LEAF_DARK)
  grad.addColorStop(0.55, LEAF_LIGHT)
  grad.addColorStop(1, LEAF_DARK)
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  ctx.lineCap = 'round'
  const step = w / 9
  for (let i = -9; i < 18; i++) {
    const x = i * step + rand() * step * 0.3
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(20,50,20,0.55)' : 'rgba(30,70,30,0.3)'
    ctx.lineWidth = i % 3 === 0 ? w * 0.008 : w * 0.004
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x + h * 0.6, h)
    ctx.stroke()
  }

  for (let i = 0; i < 6; i++) {
    const x = rand() * w
    const y = rand() * h
    const len = w * (0.15 + rand() * 0.2)
    ctx.strokeStyle = 'rgba(210,240,180,0.18)'
    ctx.lineWidth = w * (0.01 + rand() * 0.015)
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + len * 0.5, y + len * 0.83)
    ctx.stroke()
  }
}

function blob(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
  ctx.fill()
}

export function drawCrossSection(ctx, w, h, shape) {
  if (shape === 'round') {
    blob(ctx, w / 2, h / 2, w / 2, h / 2, LEAF_DARK)
    blob(ctx, w / 2, h / 2, w * 0.46, h * 0.46, NEP)
    blob(ctx, w / 2, h / 2, w * 0.28, h * 0.28, DAU)
    blob(ctx, w / 2, h / 2, w * 0.14, h * 0.13, THIT)
    return
  }
  ctx.fillStyle = LEAF_DARK
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = NEP
  ctx.fillRect(0, h * 0.04, w * 0.97, h * 0.92)
  blob(ctx, 0, h / 2, w * 0.62, h * 0.3, DAU)
  blob(ctx, 0, h / 2, w * 0.36, h * 0.15, THIT)
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.fillRect(0, h * 0.42, w * 0.3, h * 0.035)
}

export function cutPieces(variant, t) {
  const gap = 0.002 + t * 0.18
  if (variant === 'tet') {
    const seg = TET_LENGTH / 4
    return [0, 1, 2, 3].map((i) => ({ x: (i - 1.5) * (seg + gap), gap }))
  }
  return [0, 1, 2, 3].map((k) => ({ rotationY: (k * Math.PI) / 2, gap }))
}

export function tetBands(n, length) {
  const margin = length * 0.043
  const span = length - margin * 2
  return Array.from({ length: n }, (_, i) => -length / 2 + margin + (span * i) / (n - 1))
}
