export const TEX_W = 512

export function loadCanvasFonts() {
  if (typeof document === 'undefined' || !document.fonts) return Promise.resolve()
  return Promise.all([
    document.fonts.load('700 120px "Dancing Script"', 'Phúc Lộc An Vui'),
    document.fonts.load('800 40px "Bricolage Grotesque Variable"', 'Chúc Mừng'),
    document.fonts.load('700 24px "Be Vietnam Pro"', 'LỘC ĐINH MÙI'),
  ]).catch(() => {})
}
export const TEX_H = 1024

function palette(theme, mode) {
  if (mode === 'metal') {
    return { mode, paper: '#000000', ink: '#ffffff', wood: '#000000', petal: '#000000', blush: '#000000' }
  }
  if (mode === 'rough') {
    return { mode, paper: '#c8c8c8', ink: '#6e6e6e', wood: '#b4b4b4', petal: '#9a9a9a', blush: '#9a9a9a' }
  }
  return { mode, paper: theme.envelope, ink: theme.envelopeInk, wood: '#5a2a12', petal: '#ffe27a', blush: '#b8264f' }
}

function flower(ctx, x, y, r, petal, center, outline, rot = 0) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rot)
  for (let i = 0; i < 5; i++) {
    ctx.rotate((Math.PI * 2) / 5)
    ctx.beginPath()
    ctx.ellipse(0, -r * 0.55, r * 0.38, r * 0.55, 0, 0, Math.PI * 2)
    ctx.fillStyle = petal
    ctx.fill()
    if (outline) {
      ctx.lineWidth = 3
      ctx.strokeStyle = outline
      ctx.stroke()
    }
  }
  ctx.beginPath()
  ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2)
  ctx.fillStyle = center
  ctx.fill()
  ctx.restore()
}

function branch(ctx, color, points, width) {
  ctx.beginPath()
  ctx.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 6) {
    ctx.bezierCurveTo(points[i], points[i + 1], points[i + 2], points[i + 3], points[i + 4], points[i + 5])
  }
  ctx.lineWidth = width
  ctx.lineCap = 'round'
  ctx.strokeStyle = color
  ctx.stroke()
}

function grain(ctx, w, h) {
  let seed = 7
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  ctx.save()
  for (let i = 0; i < 2600; i++) {
    ctx.globalAlpha = 0.05 + rand() * 0.06
    ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#000000'
    ctx.fillRect(rand() * w, rand() * h, 1.5, 1.5)
  }
  ctx.restore()
}

function cornerSwirl(ctx, x, y, sx, sy) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(sx, sy)
  ctx.beginPath()
  ctx.arc(0, 0, 34, 0, Math.PI / 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, 0, 20, 0, Math.PI / 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(0, 0, 6, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function frame(ctx, p, w, h, mode) {
  ctx.fillStyle = p.paper
  ctx.fillRect(0, 0, w, h)
  if (mode === 'color') grain(ctx, w, h)
  ctx.strokeStyle = p.ink
  ctx.fillStyle = p.ink
  ctx.lineWidth = 6
  ctx.strokeRect(24, 24, w - 48, h - 48)
  ctx.lineWidth = 2
  ctx.strokeRect(38, 38, w - 76, h - 76)
  ctx.beginPath()
  ctx.moveTo(38, 150)
  ctx.lineTo(w - 38, 150)
  ctx.stroke()
  ctx.lineWidth = 3
  cornerSwirl(ctx, 38, 150, 1, 1)
  cornerSwirl(ctx, w - 38, 150, -1, 1)
  cornerSwirl(ctx, 38, h - 38, 1, -1)
  cornerSwirl(ctx, w - 38, h - 38, -1, -1)
}

function label(ctx, p, w, h) {
  ctx.fillStyle = p.ink
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.letterSpacing = '4px'
  ctx.font = '700 24px "Be Vietnam Pro", system-ui, sans-serif'
  ctx.fillText('LỘC ĐINH MÙI · 2027', w / 2, h - 96)
  ctx.letterSpacing = '6px'
  ctx.font = '700 22px "Be Vietnam Pro", system-ui, sans-serif'
  ctx.fillText('CUNG CHÚC TÂN XUÂN', w / 2, 94)
  ctx.letterSpacing = '0px'
}

function script(ctx, word, x, y, size, color) {
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${size}px "Dancing Script", cursive`
  ctx.fillText(word, x, y)
}

function seal(ctx, p, word, x, y, r) {
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fillStyle = p.ink
  ctx.fill()
  ctx.beginPath()
  ctx.arc(x, y, r - 8, 0, Math.PI * 2)
  ctx.strokeStyle = p.paper
  ctx.lineWidth = 2
  ctx.stroke()
  script(ctx, word, x, y + 4, r * 1.05, p.paper)
}

function cloud(ctx, x, y, s) {
  const lobes = [
    [-34, 0, 18],
    [0, -10, 26],
    [36, 0, 18],
  ]
  for (const [dx, dy, r] of lobes) {
    ctx.beginPath()
    ctx.arc(x + dx * s, y + dy * s, r * s, Math.PI, 0)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(x + dx * s, y + dy * s, r * s * 0.5, Math.PI, Math.PI * 1.9)
    ctx.stroke()
  }
  ctx.beginPath()
  ctx.moveTo(x - 60 * s, y)
  ctx.lineTo(x + 58 * s, y)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(x - 60 * s, y + 10 * s, 10 * s, -Math.PI / 2, Math.PI)
  ctx.stroke()
}

function phuc(ctx, p, w, h, word) {
  const cx = w / 2
  const cy = 450
  ctx.strokeStyle = p.ink
  ctx.fillStyle = p.ink
  ctx.lineWidth = 8
  ctx.beginPath()
  ctx.arc(cx, cy, 160, 0, Math.PI * 2)
  ctx.stroke()
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(cx, cy, 140, 0, Math.PI * 2)
  ctx.stroke()
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    ctx.beginPath()
    ctx.arc(cx + Math.cos(a) * 178, cy + Math.sin(a) * 178, i % 2 ? 4 : 8, 0, Math.PI * 2)
    ctx.fill()
  }
  script(ctx, word, cx, cy + 6, 120, p.ink)
  ctx.strokeStyle = p.ink
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  for (const [x, y, sc] of [
    [130, 730, 1],
    [380, 770, 1.1],
    [170, 850, 0.9],
    [400, 870, 0.7],
    [110, 230, 0.6],
    [410, 215, 0.6],
  ]) {
    cloud(ctx, x, y, sc)
  }
}

function mai(ctx, p, w, h, word) {
  branch(ctx, p.wood, [60, 900, 160, 760, 200, 620, 300, 520, 380, 440, 420, 360, 440, 240], 14)
  branch(ctx, p.wood, [250, 560, 180, 500, 140, 430, 110, 330], 8)
  branch(ctx, p.wood, [340, 480, 400, 520, 440, 560, 460, 640], 7)
  const spots = [
    [110, 330, 34], [440, 240, 40], [300, 520, 44], [160, 470, 30], [460, 640, 34],
    [400, 410, 30], [200, 650, 38], [120, 800, 30], [350, 300, 26], [250, 400, 22],
  ]
  spots.forEach(([x, y, r], i) => flower(ctx, x, y, r, p.petal, p.ink, p.ink, i))
  seal(ctx, p, word, 370, 790, 66)
}

function dao(ctx, p, w, h, word) {
  branch(ctx, p.wood, [452, 880, 380, 760, 330, 640, 260, 540, 200, 450, 120, 380, 70, 250], 14)
  branch(ctx, p.wood, [300, 600, 380, 560, 420, 480, 440, 360], 8)
  branch(ctx, p.wood, [200, 450, 260, 400, 300, 340, 320, 260], 7)
  const spots = [
    [70, 250, 40], [440, 360, 44], [320, 260, 36], [260, 540, 46], [140, 400, 34],
    [380, 700, 40], [420, 480, 30], [200, 620, 30], [330, 430, 26], [100, 520, 24],
  ]
  spots.forEach(([x, y, r], i) => flower(ctx, x, y, r, p.ink, p.blush, null, i * 0.7))
  seal(ctx, p, word, 140, 790, 66)
}

const GOAT_COLORS = {
  disc: '#e8f5f2',
  face: '#fff6e8',
  beard: '#efdfc6',
  line: '#6b4a3a',
  horn: '#e8b64c',
  hornLine: '#b8862f',
  pink: '#f4a6b8',
  nose: '#e58fa3',
  eye: '#1f1512',
  shine: '#ffffff',
  red: '#c8102e',
  gold: '#e8b64c',
  mai: '#ffc93c',
  maiCenter: '#d9731c',
  grass: '#8ed081',
  shadow: '#2a6f66',
}

const SHINY = ['horn', 'hornLine', 'gold']

function goatColors(mode) {
  if (mode === 'color') return GOAT_COLORS
  const flat = mode === 'metal' ? '#000000' : '#c8c8c8'
  const shiny = mode === 'metal' ? '#ffffff' : '#6e6e6e'
  return Object.fromEntries(Object.keys(GOAT_COLORS).map((k) => [k, SHINY.includes(k) ? shiny : flat]))
}

function paint(ctx, fill, stroke, width) {
  if (fill) {
    ctx.fillStyle = fill
    ctx.fill()
  }
  if (stroke) {
    ctx.strokeStyle = stroke
    ctx.lineWidth = width
    ctx.stroke()
  }
}

function oval(ctx, x, y, rx, ry, rot = 0) {
  ctx.beginPath()
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2)
}

function bezierAt([p0, p1, p2, p3], t) {
  const u = 1 - t
  return [0, 1].map((i) => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i])
}

function mirrored(ctx, draw) {
  draw()
  ctx.save()
  ctx.scale(-1, 1)
  draw()
  ctx.restore()
}

const HORN_IN = [[-28, -94], [-32, -146], [-62, -174], [-104, -158]]
const HORN_OUT = [[-104, -158], [-84, -150], [-70, -134], [-68, -86]]

function horn(ctx, C, lw) {
  ctx.beginPath()
  ctx.moveTo(...HORN_IN[0])
  ctx.bezierCurveTo(...HORN_IN[1], ...HORN_IN[2], ...HORN_IN[3])
  ctx.bezierCurveTo(...HORN_OUT[1], ...HORN_OUT[2], ...HORN_OUT[3])
  ctx.closePath()
  paint(ctx, C.horn, C.hornLine, lw)
  ctx.save()
  ctx.globalAlpha = 0.55
  ctx.lineWidth = lw * 0.6
  for (const t of [0.3, 0.46, 0.62, 0.78]) {
    ctx.beginPath()
    ctx.moveTo(...bezierAt(HORN_IN, t))
    ctx.lineTo(...bezierAt(HORN_OUT, 1 - t))
    ctx.stroke()
  }
  ctx.restore()
}

function ear(ctx, C, lw) {
  ctx.beginPath()
  ctx.moveTo(-104, -14)
  ctx.quadraticCurveTo(-160, -24, -194, 32)
  ctx.quadraticCurveTo(-150, 50, -106, 26)
  ctx.closePath()
  paint(ctx, C.face, C.line, lw)
  ctx.beginPath()
  ctx.moveTo(-112, -2)
  ctx.quadraticCurveTo(-152, -8, -176, 30)
  ctx.quadraticCurveTo(-146, 38, -114, 18)
  ctx.closePath()
  paint(ctx, C.pink)
}

function goatHead(ctx, C, lw) {
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  mirrored(ctx, () => horn(ctx, C, lw))
  mirrored(ctx, () => ear(ctx, C, lw))

  ctx.beginPath()
  ctx.moveTo(0, -107)
  ctx.bezierCurveTo(74, -107, 116, -60, 118, 15)
  ctx.bezierCurveTo(120, 75, 64, 107, 0, 107)
  ctx.bezierCurveTo(-64, 107, -120, 75, -118, 15)
  ctx.bezierCurveTo(-116, -60, -74, -107, 0, -107)
  paint(ctx, C.face, C.line, lw)

  ctx.strokeStyle = C.line
  ctx.lineWidth = lw * 0.8
  for (const [x0, y0, x1, y1, x2, y2, x3, y3] of [
    [-20, -104, -30, -78, -6, -64, 2, -80],
    [4, -105, 2, -74, 30, -68, 28, -90],
    [-36, -97, -50, -80, -38, -64, -26, -70],
  ]) {
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3)
    ctx.stroke()
  }

  mirrored(ctx, () => {
    oval(ctx, -50, 38, 16, 18)
    paint(ctx, C.eye)
    oval(ctx, -55, 31, 6, 6)
    paint(ctx, C.shine)
    oval(ctx, -44, 44, 2.8, 2.8)
    paint(ctx, C.shine)
    ctx.save()
    ctx.globalAlpha = 0.7
    oval(ctx, -78, 66, 22, 13)
    paint(ctx, C.pink)
    ctx.restore()
  })

  oval(ctx, 0, 58, 11, 6.5)
  paint(ctx, C.nose, C.line, lw * 0.5)
  ctx.beginPath()
  ctx.moveTo(-16, 74)
  ctx.quadraticCurveTo(-8, 87, 0, 76)
  ctx.quadraticCurveTo(8, 87, 16, 74)
  paint(ctx, null, C.line, lw * 0.8)

  ctx.beginPath()
  ctx.moveTo(0, 90)
  ctx.bezierCurveTo(32, 95, 28, 145, 2, 176)
  ctx.bezierCurveTo(-24, 145, -32, 95, 0, 90)
  paint(ctx, C.beard, C.line, lw)
  ctx.lineWidth = lw * 0.6
  for (const [x0, y0, cx, cy, x1, y1] of [
    [-8, 112, -12, 140, -4, 164],
    [8, 112, 12, 138, 6, 158],
  ]) {
    ctx.beginPath()
    ctx.moveTo(x0, y0)
    ctx.quadraticCurveTo(cx, cy, x1, y1)
    ctx.stroke()
  }
}

function goatBody(ctx, C, lw) {
  mirrored(ctx, () => {
    oval(ctx, -92, 70, 44, 26, 0.15)
    paint(ctx, C.face, C.line, lw)
  })
  oval(ctx, 0, 0, 100, 92)
  paint(ctx, C.face, C.line, lw)
  mirrored(ctx, () => {
    oval(ctx, -34, 92, 25, 14)
    paint(ctx, C.line, C.line, lw)
    oval(ctx, -34, 80, 25, 16)
    paint(ctx, C.face, C.line, lw)
  })
  ctx.save()
  ctx.translate(0, 34)
  ctx.rotate(-0.06)
  ctx.beginPath()
  ctx.roundRect(-28, -36, 56, 72, 5)
  paint(ctx, C.red, C.line, lw)
  ctx.beginPath()
  ctx.moveTo(-22, -34)
  ctx.lineTo(0, -12)
  ctx.lineTo(22, -34)
  paint(ctx, null, C.gold, lw * 0.75)
  oval(ctx, 0, -12, 6, 6)
  paint(ctx, C.gold)
  ctx.restore()
  mirrored(ctx, () => {
    oval(ctx, -42, 26, 17, 28, -0.4)
    paint(ctx, C.face, C.line, lw)
    oval(ctx, -32, 48, 13, 9, -0.4)
    paint(ctx, C.line, C.line, lw)
  })
}

function grass(ctx, C, x, y, s) {
  ctx.strokeStyle = C.grass
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  for (const [dx, dy, cx] of [[-14, -28, -4], [0, -40, 4], [14, -26, 6]]) {
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + cx * s, y + dy * s * 0.5, x + dx * s, y + dy * s)
    ctx.stroke()
  }
}

function de(ctx, p, w, h, word) {
  const C = goatColors(p.mode)
  const cx = w / 2
  oval(ctx, cx, 450, 179, 179)
  paint(ctx, C.disc, p.ink, 3)
  for (const [x, y, r] of [[88, 296, 22], [64, 382, 13], [100, 604, 19], [420, 630, 21], [454, 572, 13]]) {
    flower(ctx, x, y, r, C.mai, C.maiCenter, C.line, x * 0.01)
  }
  for (const [x, y, s] of [[150, 712, 1], [372, 712, 1.1], [62, 660, 0.8], [452, 690, 0.8]]) grass(ctx, C, x, y, s)

  ctx.save()
  ctx.translate(cx, 598)
  goatBody(ctx, C, 4)
  ctx.restore()
  ctx.save()
  ctx.translate(cx, 410)
  goatHead(ctx, C, 4)
  ctx.restore()

  ctx.save()
  if (p.mode === 'color') {
    ctx.shadowColor = C.shadow
    ctx.shadowOffsetX = 3
    ctx.shadowOffsetY = 4
    ctx.shadowBlur = 4
  }
  script(ctx, word, cx, 800, 100, p.ink)
  ctx.restore()
}

const painters = { phuc, mai, dao, de }

export const BLOSSOM = {
  dao: { petal: '#f48fb1', center: '#c2185b', outline: '#d6457a' },
  mai: { petal: '#ffd23f', center: '#f28c28', outline: '#f5a800' },
}

export const THEME_BLOSSOM = { phuc: 'mai', mai: 'dao', dao: 'dao', de: 'dao' }

export function drawBlossomBranch(ctx, kind, x, y, scale, flip = false) {
  const c = BLOSSOM[kind]
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(flip ? -scale : scale, scale)
  branch(ctx, '#5a2a12', [0, 0, 60, 30, 130, 46, 230, 40], 12)
  branch(ctx, '#5a2a12', [96, 40, 120, 90, 150, 118, 186, 132], 7)
  branch(ctx, '#5a2a12', [160, 44, 180, 16, 206, -4, 246, -14], 6)
  for (const [fx, fy, r] of [[72, 34, 24], [140, 46, 30], [232, 40, 32], [186, 132, 24], [246, -14, 24], [122, 92, 18], [200, 4, 16]]) {
    flower(ctx, fx, fy, r, c.petal, c.center, c.outline, fx * 0.03)
  }
  ctx.fillStyle = c.outline
  for (const [bx, by] of [[40, 16], [170, 114], [216, 56], [96, 62]]) {
    ctx.beginPath()
    ctx.ellipse(bx, by, 6, 9, 0.4, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

export function drawPattern(ctx, theme, w = TEX_W, h = TEX_H, mode = 'color') {
  const p = palette(theme, mode)
  ctx.save()
  ctx.scale(w / TEX_W, h / TEX_H)
  frame(ctx, p, TEX_W, TEX_H, mode)
  painters[theme.pattern](ctx, p, TEX_W, TEX_H, theme.word)
  label(ctx, p, TEX_W, TEX_H)
  ctx.restore()
}

export const STICKER_TEXT = 'LỘC ĐINH MÙI · 2027 · AN KHANG · '

export function drawSticker(ctx, size, theme) {
  const c = size / 2
  ctx.fillStyle = '#e8b64c'
  ctx.beginPath()
  ctx.arc(c, c, c - 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#1a1a1a'
  ctx.lineWidth = size * 0.02
  ctx.beginPath()
  ctx.arc(c, c, c - size * 0.03, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.arc(c, c, c * 0.56, 0, Math.PI * 2)
  ctx.stroke()
  ctx.fillStyle = '#1a1a1a'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `700 ${Math.round(size * 0.075)}px "Be Vietnam Pro", system-ui, sans-serif`
  const chars = Array.from(STICKER_TEXT)
  chars.forEach((ch, i) => {
    if (ch === ' ') return
    ctx.save()
    ctx.translate(c, c)
    ctx.rotate((i / chars.length) * Math.PI * 2)
    ctx.fillText(ch, 0, -c * 0.76)
    ctx.restore()
  })
  if (theme?.pattern === 'de') {
    ctx.save()
    ctx.translate(c, c + size * 0.01)
    ctx.scale(size / 720, size / 720)
    goatHead(ctx, GOAT_COLORS, 7)
    ctx.restore()
    return
  }
  ctx.fillStyle = '#c8102e'
  ctx.font = `700 ${Math.round(size * 0.3)}px "Dancing Script", cursive`
  ctx.fillText('Lộc', c, c + size * 0.02)
}

export const CARD_W = 256
export const CARD_H = 416

export function drawCard(ctx, theme) {
  ctx.fillStyle = '#fff8ec'
  ctx.fillRect(0, 0, CARD_W, CARD_H)
  ctx.strokeStyle = theme.gold
  ctx.lineWidth = 4
  ctx.strokeRect(12, 12, CARD_W - 24, CARD_H - 24)
  ctx.fillStyle = theme.envelope
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '800 38px "Bricolage Grotesque Variable", system-ui, sans-serif'
  ctx.fillText('Chúc Mừng', CARD_W / 2, 92)
  ctx.fillText('Năm Mới', CARD_W / 2, 140)
  flower(ctx, CARD_W / 2, 220, 30, theme.envelope, theme.gold, null)
  ctx.font = '700 18px "Be Vietnam Pro", system-ui, sans-serif'
  ctx.letterSpacing = '3px'
  ctx.fillText('ĐINH MÙI 2027', CARD_W / 2, 300)
  ctx.letterSpacing = '0px'
}


// Mặt sau bao: hoạ tiết chữ lặp mờ, hai nếp gấp từ góc dưới, bóng của nắp gập tam giác (nắp 3D phủ lên trên) và dòng chữ nhỏ
export const BACK_FLAP = 0.225 // nắp 3D cao W*0.45 trên thân cao 2W

export function drawBack(ctx, theme, w = TEX_W, h = TEX_H) {
  const W = TEX_W
  const H = TEX_H
  const fh = H * BACK_FLAP
  ctx.save()
  ctx.scale(w / W, h / H)
  ctx.fillStyle = theme.envelope
  ctx.fillRect(0, 0, W, H)
  grain(ctx, W, H)

  ctx.globalAlpha = 0.13
  ctx.fillStyle = theme.envelopeInk
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = '700 46px "Dancing Script", cursive'
  for (let row = 0, y = fh + 70; y < H - 120; y += 104, row++) {
    for (let x = row % 2 ? 64 : 128; x < W; x += 128) ctx.fillText(theme.word, x, y)
  }

  ctx.globalAlpha = 0.5
  ctx.strokeStyle = theme.envelopeInk
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(10, H - 10)
  ctx.lineTo(W / 2, H * 0.6)
  ctx.lineTo(W - 10, H - 10)
  ctx.stroke()

  ctx.globalAlpha = 0.28
  ctx.fillStyle = '#000000'
  ctx.beginPath()
  ctx.moveTo(0, 0)
  ctx.lineTo(W, 0)
  ctx.lineTo(W / 2, fh + 26)
  ctx.closePath()
  ctx.fill()

  ctx.globalAlpha = 1
  ctx.strokeStyle = theme.gold
  ctx.lineWidth = 4
  ctx.strokeRect(18, 18, W - 36, H - 36)
  ctx.fillStyle = theme.envelopeInk
  ctx.letterSpacing = '3px'
  ctx.font = '700 22px "Be Vietnam Pro", system-ui, sans-serif'
  ctx.fillText('Lộc Đinh Mùi · 2027', W / 2, H - 70)
  ctx.letterSpacing = '0px'
  ctx.restore()
}
