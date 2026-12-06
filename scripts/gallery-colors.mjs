// Trích bảng màu 12 ảnh + 2 thẻ câu đối của #khoanh-khac → src/data/gallery-colors.json
// Cùng thuật toán với scripts/lich-colors.mjs (scripts/palette.mjs). Chạy: node scripts/gallery-colors.mjs (cần ffmpeg)
import { writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { GALLERY, QUOTES } from '../src/data/gallery.js'
import { contrastRatio } from '../src/lib/contrast.js'
import { hexToOklch, oklchToHex } from '../src/lib/oklch.js'
import { INK_LIGHT, nudgeL, palette, pixels, round, scheme } from './palette.mjs'

const root = resolve(import.meta.dirname, '..')
const SON = hexToOklch('#c8102e') // nền đỏ son của thẻ câu đối
const DARK = new Set(['12']) // pháo hoa giao thừa: nền đêm, chữ kem
const DEEP = { '08': 0.85, '09': 0.85 } // đi lễ, thắp hương: nền trầm hơn

// Nhãn số "01 / …" là chữ nhỏ: accent phải đạt 4.5:1 với nền (scheme chỉ bảo đảm 3:1)
function finish(s) {
  const bgHex = oklchToHex(s.bg)
  const dark = s.ink !== INK_LIGHT
  return { ...s, accent: round(nudgeL(s.accent, dark ? 1 : -1, (hex) => contrastRatio(hex, bgHex) >= 4.5)) }
}

const out = {}
const row = (id, pal) => {
  out[id] = finish(scheme(pal, DARK.has(id), DEEP[id]))
  console.log(id.padEnd(4), 'dominant', oklchToHex(pal.dominant), 'vibrant', oklchToHex(pal.vibrant), '→ bg', oklchToHex(out[id].bg), 'accent', oklchToHex(out[id].accent), 'ink', out[id].ink)
}
for (const p of GALLERY) row(p.id, palette(pixels(join(root, `public/gallery/${p.id}-640.webp`))))
QUOTES.forEach((_, i) => row(`q${i}`, { dominant: SON, vibrant: SON }))

// Màu trung bình cả bộ (prefers-reduced-motion / lưới tĩnh): trung bình a,b trong OKLab của các nền sáng
const light = Object.values(out).filter((s) => s.ink === INK_LIGHT)
const avgLab = (key) => {
  const [a, b] = light.reduce(([x, y], s) => [x + s[key][1] * Math.cos((s[key][2] * Math.PI) / 180), y + s[key][1] * Math.sin((s[key][2] * Math.PI) / 180)], [0, 0])
  const L = light.reduce((t, s) => t + s[key][0], 0) / light.length
  return [L, Math.hypot(a, b) / light.length, ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360]
}
const avgDom = avgLab('bg')
out.avg = finish(scheme({ dominant: [avgDom[0], avgDom[1] / 0.35, avgDom[2]], vibrant: avgLab('accent') }, false))
console.log('avg  → bg', oklchToHex(out.avg.bg), 'accent', oklchToHex(out.avg.accent))

writeFileSync(join(root, 'src/data/gallery-colors.json'), JSON.stringify(out, null, 2) + '\n')
