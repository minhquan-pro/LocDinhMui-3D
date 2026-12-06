// Ảnh tem #phong-tuc: duotone 2 màu + lưới halftone mờ + lệch màu offset, xử lý trước khi build.
// Nguồn: public/gallery/<stampSrc>.webp (scripts/gallery-images.mjs ... customs). Ra public/stamps (deploy cùng build, không qua S3).
// Chạy: node scripts/stamp-images.mjs
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { CUSTOMS, STAMP_ASPECT, STAMP_WIDTHS, stampSrc } from '../src/data/customs.js'

const root = resolve(import.meta.dirname, '..')
const outDir = join(root, 'public/stamps')
const tmp = mkdtempSync(join(tmpdir(), 'stamps-'))
mkdirSync(outDir, { recursive: true })

const run = (cmd, args, input) => execFileSync(cmd, args, { input, maxBuffer: 1 << 28, stdio: ['pipe', 'pipe', 'pipe'] })
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const smooth = (a, b, x) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}

// Độ phủ mực của một chấm halftone (0..1) tại toạ độ đã xoay, theo độ đậm tone
function dot(u, v, tone, aa) {
  const du = u - Math.floor(u) - 0.5
  const dv = v - Math.floor(v) - 0.5
  const r = 0.72 * Math.sqrt(tone)
  // chấm nhỏ hơn vùng khử răng cưa thì mờ dần, để tone 0 không còn chấm
  return (1 - smooth(r - aa, r + aa, Math.hypot(du, dv))) * Math.min(r / aa, 1)
}
assert.equal(dot(0.5, 0.5, 0, 0.05), 0)
assert.equal(dot(0.5, 0.5, 1, 0.05), 1)
assert.ok(dot(0, 0, 0.3, 0.05) < 0.01)

function printStamp(rgb, w, h, { ink, paper }) {
  const n = w * h
  const lum = new Float32Array(n)
  for (let i = 0; i < n; i++) lum[i] = (0.2126 * rgb[i * 3] + 0.7152 * rgb[i * 3 + 1] + 0.0722 * rgb[i * 3 + 2]) / 255
  // Kéo dãn tương phản theo phân vị 2%–98%
  const sorted = Float32Array.from(lum).sort()
  const lo = sorted[Math.floor(n * 0.02)]
  const hi = sorted[Math.floor(n * 0.98)]
  const tone = new Float32Array(n)
  for (let i = 0; i < n; i++) tone[i] = Math.pow(1 - Math.min(Math.max((lum[i] - lo) / (hi - lo), 0), 1), 1.1)

  const cell = w / 110
  const [ca, sa] = [Math.cos(Math.PI / 4), Math.sin(Math.PI / 4)]
  const aa = 1 / cell
  const dx = Math.round(w / 320)
  const [I, P] = [hex(ink), hex(paper)]
  const out = Buffer.alloc(n * 3)
  let seed = 7
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 0.06
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x
      const t = tone[i]
      const ht = dot((x * ca - y * sa) / cell, (x * sa + y * ca) / cell, t, aa)
      // Bản in chính: 65% tone liền + 35% chấm lưới; bản phụ lệch vài px như in offset lệch khuôn
      const ghost = tone[Math.min(y + dx, h - 1) * w + Math.min(x + 2 * dx, w - 1)]
      const k = Math.min(Math.max(0.65 * t + 0.35 * ht + 0.12 * (ghost - t) + noise(), 0), 1)
      for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.round(P[c] + (I[c] - P[c]) * k)
    }
  return out
}

for (const c of CUSTOMS) {
  const src = join(root, 'public/gallery', `${stampSrc(c)}.webp`)
  for (const w of STAMP_WIDTHS) {
    const h = Math.round(w / STAMP_ASPECT)
    const fx = c.stamp.focusX ?? 0.5
    // Cắt khung dọc theo STAMP_ASPECT quanh focusX rồi thu nhỏ
    const vf = `crop='min(iw,ih*${STAMP_ASPECT})':'min(ih,iw/${STAMP_ASPECT})':'(iw-min(iw,ih*${STAMP_ASPECT}))*${fx}':'(ih-min(ih,iw/${STAMP_ASPECT}))/2',scale=${w}:${h}:flags=lanczos`
    const raw = run('ffmpeg', ['-v', 'error', '-i', src, '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])
    assert.equal(raw.length, w * h * 3, `${c.id} raw size`)
    const png = join(tmp, `${c.id}-${w}.png`)
    writeFileSync(join(tmp, 'raw'), printStamp(raw, w, h, c.stamp))
    run('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${w}x${h}`, '-i', join(tmp, 'raw'), png])
    const base = join(outDir, `${c.id}-${w}`)
    run('ffmpeg', ['-v', 'error', '-y', '-i', png, '-c:v', 'libsvtav1', '-crf', '30', '-frames:v', '1', '-pix_fmt', 'yuv420p', `${base}.avif`])
    run('cwebp', ['-quiet', '-q', '80', png, '-o', `${base}.webp`])
  }
  console.log(c.id, STAMP_WIDTHS.join(','))
}
rmSync(tmp, { recursive: true })
