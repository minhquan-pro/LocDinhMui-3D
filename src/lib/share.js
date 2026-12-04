import { THEME_BLOSSOM, drawBlossomBranch, drawPattern, loadCanvasFonts } from '../three/patterns.js'

export const MAX_NAME = 24
const segmenter = new Intl.Segmenter('vi', { granularity: 'grapheme' })

function graphemes(text) {
  return Array.from(segmenter.segment(text), (s) => s.segment)
}

export function cleanName(raw) {
  const text = raw.normalize('NFC').trim().replace(/\s+/g, ' ')
  return graphemes(text).slice(0, MAX_NAME).join('').trim()
}

export function slugify(name) {
  const slug = name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return slug || 'ban'
}

function splitLongWord(ctx, word, maxWidth) {
  const parts = []
  let current = ''
  for (const g of graphemes(word)) {
    if (current && ctx.measureText(current + g).width > maxWidth) {
      parts.push(current)
      current = g
    } else {
      current += g
    }
  }
  if (current) parts.push(current)
  return parts
}

function ellipsize(ctx, line, maxWidth) {
  let chars = graphemes(line)
  while (chars.length && ctx.measureText(chars.join('') + '…').width > maxWidth) chars = chars.slice(0, -1)
  return chars.join('').trimEnd() + '…'
}

export function wrapLines(ctx, text, maxWidth, maxLines = 3) {
  const lines = []
  let current = ''
  for (const word of text.split(' ')) {
    const pieces = ctx.measureText(word).width > maxWidth ? splitLongWord(ctx, word, maxWidth) : [word]
    for (const piece of pieces) {
      const candidate = current ? `${current} ${piece}` : piece
      if (current && ctx.measureText(candidate).width > maxWidth) {
        lines.push(current)
        current = piece
      } else {
        current = candidate
      }
    }
  }
  if (current) lines.push(current)
  if (lines.length <= maxLines) return lines
  const kept = lines.slice(0, maxLines)
  kept[maxLines - 1] = ellipsize(ctx, kept[maxLines - 1], maxWidth)
  return kept
}

const SHARE_W = 1080
const SHARE_H = 1350
const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif'
const BODY = '"Be Vietnam Pro", system-ui, sans-serif'

async function loadFonts() {
  if (!document.fonts) return
  await Promise.all([
    document.fonts.load(`800 96px ${DISPLAY}`, 'Lộc'),
    document.fonts.load(`700 40px ${BODY}`, 'Lộc'),
    document.fonts.load(`400 40px ${BODY}`, 'Lộc'),
    loadCanvasFonts(),
  ])
}

function drawEnvelope(ctx, theme) {
  const w = 250
  const h = 500
  const env = document.createElement('canvas')
  env.width = w
  env.height = h
  drawPattern(env.getContext('2d'), theme, w, h)
  ctx.save()
  ctx.translate(SHARE_W / 2, 600)
  ctx.rotate(-0.08)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.35)'
  ctx.shadowBlur = 40
  ctx.shadowOffsetY = 20
  ctx.drawImage(env, -w / 2, -h / 2)
  ctx.restore()
}

export function drawBanhChung(ctx, x, y, size) {
  ctx.save()
  ctx.translate(x + size / 2, y + size / 2)
  ctx.rotate(-0.12)
  const h = size / 2
  ctx.fillStyle = '#2f7d3a'
  ctx.strokeStyle = '#1d4f25'
  ctx.lineWidth = size * 0.05
  ctx.beginPath()
  ctx.roundRect(-h, -h, size, size, size * 0.12)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#4c9a4f'
  ctx.beginPath()
  ctx.roundRect(-h * 0.72, -h * 0.72, size * 0.72, size * 0.72, size * 0.08)
  ctx.fill()
  ctx.strokeStyle = '#f3e6c4'
  ctx.lineWidth = size * 0.06
  for (const d of [-0.28, 0.28]) {
    ctx.beginPath()
    ctx.moveTo(d * size, -h)
    ctx.lineTo(d * size, h)
    ctx.moveTo(-h, d * size)
    ctx.lineTo(h, d * size)
    ctx.stroke()
  }
  ctx.restore()
}

export async function renderShareImage({ name, theme, wish }) {
  await loadFonts()
  const canvas = document.createElement('canvas')
  canvas.width = SHARE_W
  canvas.height = SHARE_H
  const ctx = canvas.getContext('2d')

  ctx.fillStyle = theme.pickBg
  ctx.fillRect(0, 0, SHARE_W, SHARE_H)
  const glow = ctx.createRadialGradient(SHARE_W / 2, 600, 50, SHARE_W / 2, 600, 700)
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.18)')
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, SHARE_W, SHARE_H)

  ctx.fillStyle = theme.pickInk
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 40px ${BODY}`
  ctx.fillText('Lì xì cho', SHARE_W / 2, 110)

  ctx.font = `800 88px ${DISPLAY}`
  const nameLines = wrapLines(ctx, name, SHARE_W - 160, 2)
  nameLines.forEach((line, i) => ctx.fillText(line, SHARE_W / 2, 200 + i * 96))

  const kind = THEME_BLOSSOM[theme.pattern]
  drawBlossomBranch(ctx, kind, -10, 380, 1.5)
  drawBlossomBranch(ctx, kind, SHARE_W + 10, 640, 1.45, true)
  drawEnvelope(ctx, theme)

  ctx.fillStyle = theme.pickInk
  ctx.font = `400 42px ${BODY}`
  const wishLines = wrapLines(ctx, wish.text, SHARE_W - 200, 3)
  wishLines.forEach((line, i) => ctx.fillText(line, SHARE_W / 2, 940 + i * 58))

  ctx.font = `700 40px ${BODY}`
  const valueText = `Mệnh giá: ${wish.value}`
  const pillW = Math.min(SHARE_W - 120, ctx.measureText(valueText).width + 80)
  ctx.fillStyle = theme.pickInk
  ctx.beginPath()
  ctx.roundRect(SHARE_W / 2 - pillW / 2, 1130, pillW, 80, 40)
  ctx.fill()
  ctx.fillStyle = theme.pickBg
  ctx.fillText(wrapLines(ctx, valueText, pillW - 60, 1)[0], SHARE_W / 2, 1171)

  drawBanhChung(ctx, SHARE_W - 150, SHARE_H - 210, 110)

  ctx.fillStyle = theme.pickInk
  ctx.globalAlpha = 0.8
  ctx.font = `700 28px ${BODY}`
  ctx.fillText('Lộc Đinh Mùi · Tết 2027', SHARE_W / 2, 1290)
  ctx.globalAlpha = 1

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/png'),
  )
}

function toBlob(canvas) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/png'),
  )
}

function seededRng(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function tornRect(ctx, x, y, w, h, rng) {
  const step = 14
  const j = () => (rng() - 0.5) * 9
  ctx.beginPath()
  ctx.moveTo(x, y)
  for (let i = step; i < w; i += step) ctx.lineTo(x + i, y + j())
  for (let i = 0; i < h; i += step) ctx.lineTo(x + w + j(), y + i)
  for (let i = w; i > 0; i -= step) ctx.lineTo(x + i, y + h + j())
  for (let i = h; i > 0; i -= step) ctx.lineTo(x + j(), y + i)
  ctx.closePath()
}

function drawSeal(ctx, x, y, size) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(-0.14)
  ctx.globalAlpha = 0.9
  ctx.strokeStyle = '#c8102e'
  ctx.fillStyle = '#c8102e'
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.roundRect(-size / 2, -size / 2, size, size, 10)
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `800 ${Math.round(size * 0.34)}px ${DISPLAY}`
  ctx.fillText('LỘC', 0, -size * 0.17)
  ctx.font = `800 ${Math.round(size * 0.17)}px ${DISPLAY}`
  ctx.fillText('ĐINH MÙI', 0, size * 0.22)
  ctx.restore()
}

const SCRIPT = '"Dancing Script", cursive'

export async function renderQueImage(que) {
  await loadFonts()
  if (document.fonts) await document.fonts.load(`700 60px ${SCRIPT}`, `${que.name} ${que.verse.join(' ')}`).catch(() => {})
  const canvas = document.createElement('canvas')
  canvas.width = SHARE_W
  canvas.height = SHARE_H
  const ctx = canvas.getContext('2d')
  const rng = seededRng(que.id * 977)

  ctx.fillStyle = '#3b2314'
  ctx.fillRect(0, 0, SHARE_W, SHARE_H)
  const glow = ctx.createRadialGradient(SHARE_W / 2, 600, 100, SHARE_W / 2, 600, 900)
  glow.addColorStop(0, 'rgba(255, 200, 120, 0.18)')
  glow.addColorStop(1, 'rgba(0, 0, 0, 0.25)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, SHARE_W, SHARE_H)

  const px = 90
  const py = 80
  const pw = SHARE_W - px * 2
  const ph = 1170
  ctx.save()
  ctx.shadowColor = 'rgba(0, 0, 0, 0.5)'
  ctx.shadowBlur = 40
  ctx.shadowOffsetY = 20
  tornRect(ctx, px, py, pw, ph, rng)
  ctx.fillStyle = '#f3e7cc'
  ctx.fill()
  ctx.restore()

  ctx.save()
  tornRect(ctx, px, py, pw, ph, seededRng(que.id * 977))
  ctx.clip()
  ctx.lineCap = 'round'
  for (let i = 0; i < 420; i++) {
    const x = px + rng() * pw
    const y = py + rng() * ph
    const len = 20 + rng() * 70
    ctx.strokeStyle = `rgba(140, 105, 60, ${0.06 + rng() * 0.12})`
    ctx.lineWidth = 0.8 + rng() * 1.6
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + (rng() - 0.5) * 20, y + len / 2, x + (rng() - 0.5) * 16, y + len)
    ctx.stroke()
  }
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(110, 80, 40, ${rng() * 0.18})`
    ctx.fillRect(px + rng() * pw, py + rng() * ph, 2, 2)
  }
  ctx.restore()

  const left = 170
  const width = SHARE_W - left * 2
  let y = 190
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = '#c8102e'
  ctx.font = `700 30px ${BODY}`
  if ('letterSpacing' in ctx) ctx.letterSpacing = '5px'
  ctx.fillText(`QUẺ SỐ ${que.id} · ${que.tier.toUpperCase()}`, left, y)
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px'

  ctx.fillStyle = '#1a1a1a'
  ctx.font = `700 96px ${SCRIPT}`
  y += 30
  for (const line of wrapLines(ctx, que.name, width, 2)) {
    y += 104
    ctx.fillText(line, left, y)
  }

  ctx.font = `700 52px ${SCRIPT}`
  y += 30
  for (const verse of que.verse) {
    for (const line of wrapLines(ctx, verse, width, 2)) {
      y += 66
      ctx.fillText(line, left, y)
    }
  }

  y += 50
  ctx.strokeStyle = 'rgba(26, 26, 26, 0.3)'
  ctx.lineWidth = 3
  ctx.setLineDash([12, 10])
  ctx.beginPath()
  ctx.moveTo(left, y)
  ctx.lineTo(left + width, y)
  ctx.stroke()
  ctx.setLineDash([])

  const rows = [
    ['CÔNG VIỆC', que.advice.congViec],
    ['TÌNH DUYÊN', que.advice.tinhDuyen],
    ['SỨC KHỎE', que.advice.sucKhoe],
  ]
  const textLeft = left + 210
  y += 20
  for (const [label, text] of rows) {
    y += 52
    ctx.fillStyle = '#c8102e'
    ctx.font = `700 24px ${BODY}`
    ctx.fillText(label, left, y)
    ctx.fillStyle = '#1a1a1a'
    ctx.font = `400 31px ${BODY}`
    const lines = wrapLines(ctx, text, width - 210, 2)
    lines.forEach((line, i) => ctx.fillText(line, textLeft, y + i * 42))
    y += 42 * (lines.length - 1) + 14
  }

  y += 56
  ctx.fillStyle = '#c8102e'
  ctx.font = `700 24px ${BODY}`
  ctx.fillText('VẬT MAY MẮN', left, y)
  ctx.fillStyle = '#1a1a1a'
  ctx.font = `700 34px ${BODY}`
  ctx.fillText(wrapLines(ctx, que.lucky, width - 420, 1)[0], textLeft, y)

  drawSeal(ctx, SHARE_W - 210, py + ph - 95, 150)

  ctx.fillStyle = '#fff4e0'
  ctx.globalAlpha = 0.8
  ctx.textAlign = 'center'
  ctx.font = `700 28px ${BODY}`
  ctx.fillText('Quẻ chỉ để vui đầu năm · Lộc Đinh Mùi', SHARE_W / 2, SHARE_H - 40)
  ctx.globalAlpha = 1
  return toBlob(canvas)
}
