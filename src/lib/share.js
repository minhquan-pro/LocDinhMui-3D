import { drawBlossomBranch, drawPattern, loadCanvasFonts } from '../three/patterns.js'
import { luminance } from './contrast.js'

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


export const SHARE_W = 1080
const DISPLAY = '"Bricolage Grotesque Variable", system-ui, sans-serif'
const BODY = '"Be Vietnam Pro", system-ui, sans-serif'
const MONO = '"JetBrains Mono", ui-monospace, monospace'
const SCRIPT = '"Dancing Script", cursive'
const CREAM = '#fff8ec'
const BROWN = '#4a2412'
const NHU = '#c9973a'
const SEAL_RED = '#b3121f'

// Toạ độ theo khung rộng 1080. Story giữ bố cục, giãn khoảng cách và phóng bao theo k.
export const LAYOUTS = {
  post: { h: 1350, label: 104, gui: 168, name1: 322, name2: [274, 374], envY: 786, k: 1.1, strip: 1090, stripH: 140, foot: 1288 },
  story: { h: 1920, label: 230, gui: 315, name1: 490, name2: [445, 550], envY: 1110, k: 1.4, strip: 1560, stripH: 170, foot: 1830 },
}

// Bao gốc 250×500 (tỉ lệ texture 1:2), thiệp nhô 100 khỏi miệng bao
const EW = 250
const EH = 500
const TICKET_UP = 100
const TW = 228
const TILT = (-8 * Math.PI) / 180

async function loadFonts() {
  if (!document.fonts) return
  const vi = 'Gửi Lộc Đinh Mùi Ậ Ễ Ỹ ữ ẫ'
  await Promise.all([
    document.fonts.load(`800 140px ${DISPLAY}`, vi),
    document.fonts.load(`700 48px ${SCRIPT}`, vi),
    document.fonts.load(`500 24px ${MONO}`, vi),
    document.fonts.load(`700 24px ${BODY}`, vi),
    loadCanvasFonts(),
  ]).catch(() => {})
  await document.fonts.ready
}

function seeded(seed) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16)
  return `rgb(${[16, 8, 0].map((s) => Math.round(((n >> s) & 255) * f)).join(',')})`
}

// Tên dài: co 140 → 96px, vẫn tràn thì xuống tối đa 2 dòng ở 96px
export function fitName(ctx, name, maxWidth) {
  for (let size = 140; size >= 96; size -= 4) {
    ctx.font = `800 ${size}px ${DISPLAY}`
    if (ctx.measureText(name).width <= maxWidth) return { size, lines: [name] }
  }
  return { size: 96, lines: wrapLines(ctx, name, maxWidth, 2) }
}

// Lời chúc: chữ viết tay to nhất mà vẫn vừa 2 dòng
export function fitWish(ctx, text, maxWidth) {
  for (const size of [52, 48, 44, 40]) {
    ctx.font = `700 ${size}px ${SCRIPT}`
    if (wrapLines(ctx, text, maxWidth, 99).length <= 2) return { size, lines: wrapLines(ctx, text, maxWidth, 2) }
  }
  return { size: 40, lines: wrapLines(ctx, text, maxWidth, 2) }
}

function drawBackground(ctx, theme, h, cy) {
  ctx.fillStyle = theme.shareBg
  ctx.fillRect(0, 0, SHARE_W, h)
  ctx.save()
  ctx.translate(SHARE_W / 2, cy)
  // Tia nắng đẩy nền ra xa màu chữ (nền tối thì tia tối hơn) để không làm tụt tương phản
  const darkRays = luminance(theme.shareInk) > luminance(theme.shareBg)
  ctx.fillStyle = darkRays ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.3)'
  const rays = 24
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, h * 1.3, a, a + Math.PI / rays)
    ctx.closePath()
    ctx.fill()
  }
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 340)
  glow.addColorStop(0, 'rgba(255,236,190,0.4)')
  glow.addColorStop(1, 'rgba(255,236,190,0)')
  ctx.fillStyle = glow
  ctx.fillRect(-340, -340, 680, 680)
  ctx.restore()
  const rand = seeded(11)
  for (let i = 0; i < 4000; i++) {
    ctx.globalAlpha = 0.03 + rand() * 0.04
    ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#000000'
    ctx.fillRect(rand() * SHARE_W, rand() * h, 2, 2)
  }
  ctx.globalAlpha = 1
}

const CLOUD_D = 'M4 22h46a7 7 0 0 0 0-14 9 9 0 0 0-17-3 7 7 0 0 0-12 4 6 6 0 0 0-7 6M24 16a4 4 0 1 1 6 0M40 14a3 3 0 1 1 5 0'

// Viền cắt giấy: dải đậm mép răng cưa tròn + chỉ nhũ mảnh + mây cát tường 4 góc
function drawFrame(ctx, theme, h) {
  const B = 24
  ctx.fillStyle = shade(theme.shareBg, 0.6)
  ctx.fillRect(0, 0, SHARE_W, B)
  ctx.fillRect(0, h - B, SHARE_W, B)
  ctx.fillRect(0, 0, B, h)
  ctx.fillRect(SHARE_W - B, 0, B, h)
  ctx.beginPath()
  for (let x = B; x <= SHARE_W - B; x += 24) {
    ctx.moveTo(x + 8, B)
    ctx.arc(x, B, 8, 0, Math.PI * 2)
    ctx.moveTo(x + 8, h - B)
    ctx.arc(x, h - B, 8, 0, Math.PI * 2)
  }
  for (let y = B; y <= h - B; y += 24) {
    ctx.moveTo(B + 8, y)
    ctx.arc(B, y, 8, 0, Math.PI * 2)
    ctx.moveTo(SHARE_W - B + 8, y)
    ctx.arc(SHARE_W - B, y, 8, 0, Math.PI * 2)
  }
  ctx.fill()
  ctx.strokeStyle = theme.gold
  ctx.lineWidth = 3
  ctx.strokeRect(46, 46, SHARE_W - 92, h - 92)
  ctx.lineWidth = 2.4
  ctx.lineCap = 'round'
  const cloud = new Path2D(CLOUD_D)
  for (const [x, y, sx, sy] of [[58, 58, 1, 1], [SHARE_W - 58, 58, -1, 1], [58, h - 58, 1, -1], [SHARE_W - 58, h - 58, -1, -1]]) {
    ctx.save()
    ctx.translate(x, y)
    ctx.scale(sx * 1.1, sy * 1.1)
    ctx.stroke(cloud)
    ctx.restore()
  }
}

function drawGrass(ctx, x, y) {
  ctx.save()
  ctx.strokeStyle = '#7cc35a'
  ctx.lineWidth = 6
  ctx.lineCap = 'round'
  for (const [dx, dy, c] of [[-26, -40, -8], [-8, -62, 2], [10, -52, 8], [28, -34, 12]]) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + c, y + dy * 0.5, x + dx, y + dy)
    ctx.stroke()
  }
  ctx.restore()
}

function drawCoin(ctx, x, y, r) {
  ctx.save()
  ctx.translate(x, y)
  ctx.shadowColor = 'rgba(0,0,0,0.3)'
  ctx.shadowBlur = 10
  ctx.shadowOffsetY = 4
  const g = ctx.createRadialGradient(-r * 0.35, -r * 0.35, r * 0.1, 0, 0, r)
  g.addColorStop(0, '#fff1b0')
  g.addColorStop(0.55, '#f2c443')
  g.addColorStop(1, '#c98d12')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(0, 0, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.strokeStyle = '#a06a08'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#8a5a06'
  ctx.fillRect(-r * 0.22, -r * 0.22, r * 0.44, r * 0.44)
  ctx.restore()
}

function drawScatter(ctx, theme, L) {
  const cx = SHARE_W / 2
  const { envY: cy, k } = L
  if (theme.pattern === 'de') {
    drawGrass(ctx, 150, L.strip - 6)
    drawGrass(ctx, SHARE_W - 150, L.strip - 6)
  }
  const top = cy - k * (EH / 2 + TICKET_UP)
  const rand = seeded(theme.pattern.length * 97 + 5)
  const light = luminance(theme.shareBg) > luminance(theme.shareInk)
  const colors = light ? ['#c8102e', '#9e1018', '#e94f7a', '#ffffff'] : [theme.gold, theme.petal, '#ffd23f', '#ffffff', theme.envelope]
  for (let i = 0; i < 18; i++) {
    const left = i % 2 === 0
    const x = left ? 110 + rand() * 250 : SHARE_W - 110 - rand() * 250
    const y = top + rand() * (L.strip - 50 - top)
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(rand() * Math.PI)
    ctx.fillStyle = colors[i % colors.length]
    if (i % 3 === 0) {
      ctx.beginPath()
      ctx.ellipse(0, 0, 9, 15, 0, 0, Math.PI * 2)
      ctx.fillStyle = theme.petal
      ctx.fill()
    } else {
      ctx.fillRect(-4, -9, 8, 18)
    }
    ctx.restore()
  }
  for (const [dx, dy, r] of [[-215, -150, 34], [232, -60, 30], [-195, 175, 28], [210, 195, 38]]) {
    drawCoin(ctx, cx + dx * k, cy + dy * k, r * k)
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

// Bao vẽ từ texture mẫu 1024×2048, thiệp mệnh giá nằm sau bao, nhô lên từ miệng bao
function drawEnvelope(ctx, theme, value, cx, cy, k) {
  const tex = document.createElement('canvas')
  tex.width = 1024
  tex.height = 2048
  drawPattern(tex.getContext('2d'), theme, tex.width, tex.height)

  ctx.save()
  ctx.translate(cx, cy)
  ctx.scale(k, k)
  ctx.rotate(TILT)

  const tx = -TW / 2
  const ty = -EH / 2 - TICKET_UP
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.25)'
  ctx.shadowBlur = 18
  ctx.shadowOffsetY = 6
  ctx.fillStyle = CREAM
  roundRect(ctx, tx, ty, TW, TICKET_UP + 60, 10)
  ctx.fill()
  ctx.restore()
  ctx.strokeStyle = NHU
  ctx.lineWidth = 2.5
  roundRect(ctx, tx + 8, ty + 8, TW - 16, TICKET_UP + 60, 6)
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#9e1018'
  ctx.font = `500 16px ${MONO}`
  ctx.letterSpacing = '4px'
  ctx.fillText('MỆNH GIÁ', 0, ty + 27)
  ctx.letterSpacing = '0px'
  ctx.fillStyle = BROWN
  ctx.font = `800 26px ${DISPLAY}`
  const lines = wrapLines(ctx, value, TW - 36, 2)
  const first = lines.length === 1 ? ty + 64 : ty + 54
  lines.forEach((line, i) => ctx.fillText(line, 0, first + i * 28))
  // bóng mép miệng bao đổ lên thiệp
  const lip = ctx.createLinearGradient(0, -EH / 2 - 16, 0, -EH / 2)
  lip.addColorStop(0, 'rgba(0,0,0,0)')
  lip.addColorStop(1, 'rgba(0,0,0,0.22)')
  ctx.fillStyle = lip
  ctx.fillRect(tx, -EH / 2 - 16, TW, 16)

  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.4)'
  ctx.shadowBlur = 50
  ctx.shadowOffsetX = 10
  ctx.shadowOffsetY = 26
  ctx.fillStyle = theme.envelope
  roundRect(ctx, -EW / 2, -EH / 2, EW, EH, 12)
  ctx.fill()
  ctx.restore()
  ctx.save()
  roundRect(ctx, -EW / 2, -EH / 2, EW, EH, 12)
  ctx.clip()
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(tex, -EW / 2, -EH / 2, EW, EH)
  ctx.restore()
  ctx.restore()
}

function drawWish(ctx, text, y, h) {
  const x = 110
  const w = SHARE_W - 220
  const n = 22
  ctx.save()
  ctx.shadowColor = 'rgba(0,0,0,0.22)'
  ctx.shadowBlur = 20
  ctx.shadowOffsetY = 8
  ctx.fillStyle = CREAM
  ctx.beginPath()
  ctx.moveTo(x - n, y)
  ctx.lineTo(x + w + n, y)
  ctx.lineTo(x + w, y + h / 2)
  ctx.lineTo(x + w + n, y + h)
  ctx.lineTo(x - n, y + h)
  ctx.lineTo(x, y + h / 2)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
  ctx.strokeStyle = NHU
  ctx.lineWidth = 2
  ctx.strokeRect(x + 12, y + 10, w - 24, h - 20)

  const { size, lines } = fitWish(ctx, text, w - 200)
  ctx.fillStyle = BROWN
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lh = size * 1.2
  lines.forEach((line, i) => ctx.fillText(line, SHARE_W / 2, y + h / 2 + (i - (lines.length - 1) / 2) * lh))
}

function drawSeal(ctx, x, y, size) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(-0.2)
  ctx.shadowColor = 'rgba(0,0,0,0.25)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetY = 3
  ctx.fillStyle = SEAL_RED
  roundRect(ctx, -size / 2, -size / 2, size, size, 14)
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.strokeStyle = '#fff4e0'
  ctx.lineWidth = 2.5
  ctx.strokeRect(-size / 2 + 10, -size / 2 + 10, size - 20, size - 20)
  ctx.fillStyle = '#fff4e0'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `800 ${size * 0.24}px ${DISPLAY}`
  ctx.fillText('LỘC', 0, -size * 0.2)
  ctx.font = `700 ${size * 0.13}px ${BODY}`
  ctx.fillText('ĐINH MÙI', 0, size * 0.04)
  ctx.font = `800 ${size * 0.18}px ${DISPLAY}`
  ctx.fillText('2027', 0, size * 0.25)
  ctx.restore()
}

export async function renderShareImage({ name, theme, wish, sender = '', format = 'post' }) {
  await loadFonts()
  const L = LAYOUTS[format]
  const canvas = document.createElement('canvas')
  canvas.width = SHARE_W
  canvas.height = L.h
  const ctx = canvas.getContext('2d')
  const ink = theme.shareInk

  drawBackground(ctx, theme, L.h, L.envY)
  drawFrame(ctx, theme, L.h)
  const kind = theme.pattern === 'dao' ? 'dao' : 'mai'
  ctx.save()
  // mai vàng trên nền vàng: đổ bóng mực để cành không chìm
  if (luminance(theme.shareBg) > luminance(ink)) {
    ctx.shadowColor = 'rgba(90,10,16,0.45)'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 2
  }
  drawBlossomBranch(ctx, kind, 28, 96, 0.74)
  drawBlossomBranch(ctx, kind, SHARE_W - 28, 96, 0.74, true)
  ctx.restore()

  ctx.fillStyle = ink
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `500 24px ${MONO}`
  ctx.letterSpacing = '6px'
  ctx.fillText('LÌ XÌ TẾT ĐINH MÙI', SHARE_W / 2, L.label)
  ctx.letterSpacing = '0px'
  ctx.textBaseline = 'alphabetic'
  ctx.font = `700 56px ${SCRIPT}`
  ctx.fillText('Gửi', SHARE_W / 2, L.gui)
  const fit = fitName(ctx, name, SHARE_W - 220)
  ctx.font = `800 ${fit.size}px ${DISPLAY}`
  const ys = fit.lines.length === 1 ? [L.name1] : L.name2
  fit.lines.forEach((line, i) => ctx.fillText(line, SHARE_W / 2, ys[i]))

  drawScatter(ctx, theme, L)
  drawEnvelope(ctx, theme, wish.value, SHARE_W / 2, L.envY, L.k)
  drawWish(ctx, wish.text, L.strip, L.stripH)
  drawSeal(ctx, SHARE_W - 140, L.strip + L.stripH - 24, 104)

  ctx.fillStyle = ink
  ctx.textBaseline = 'middle'
  ctx.globalAlpha = 0.7
  ctx.font = `500 22px ${MONO}`
  ctx.letterSpacing = '4px'
  ctx.fillText('Tết Đinh Mùi · 2027', SHARE_W / 2, L.foot)
  ctx.letterSpacing = '0px'
  ctx.globalAlpha = 1
  if (sender) {
    ctx.textAlign = 'left'
    ctx.font = `700 24px ${BODY}`
    ctx.fillText(wrapLines(ctx, `Từ: ${sender}`, 230, 1)[0], 140, L.foot)
  }

  return toBlob(canvas)
}

function toBlob(canvas) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('toBlob failed'))), 'image/png'),
  )
}
