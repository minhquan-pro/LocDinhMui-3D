// Trích bảng màu từ 8 ảnh #lich-tet (public/gallery/lich-<id>-640.webp) → src/data/lich-colors.json
// Chạy: node scripts/lich-colors.mjs   (cần ffmpeg, như gallery-images.mjs)
import { writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { LICH_TET } from '../src/data/lichTet.js'
import { hexToOklch, oklchToHex } from '../src/lib/oklch.js'
import { INK_LIGHT, palette, pixels, round, scheme } from './palette.mjs'

const root = resolve(import.meta.dirname, '..')
// Ảnh Mùng 1: gỗ tối + áo đỏ chiếm nhiều điểm ảnh hơn vườn xanh, nhưng ý đồ là nền xanh rêu (và tránh trùng hồng với Ông Táo)
const HUE_RANGE = { 'mung-1': [90, 165] }
const out = {
  // Tờ "hôm nay" giữ tường vàng cũ
  'hom-nay': (() => {
    const bg = hexToOklch('#F6E7C1')
    return { bg: round(bg), bgDeep: round([bg[0] - 0.08, bg[1], bg[2]]), accent: round(hexToOklch('#c8102e')), ink: INK_LIGHT }
  })(),
}
for (const m of LICH_TET) {
  const pal = palette(pixels(join(root, `public/gallery/lich-${m.id}-640.webp`)), HUE_RANGE[m.id])
  out[m.id] = scheme(pal, m.id === 'giao-thua')
  const hex = (k) => (pal[k] ? oklchToHex(pal[k]) : '—')
  console.log(
    m.id.padEnd(16),
    ['dominant', 'vibrant', 'muted', 'darkMuted', 'lightMuted'].map((k) => `${k}=${hex(k)}`).join(' '),
    '→ bg',
    oklchToHex(out[m.id].bg),
    'accent',
    oklchToHex(out[m.id].accent),
  )
}
writeFileSync(join(root, 'src/data/lich-colors.json'), JSON.stringify(out, null, 2) + '\n')
