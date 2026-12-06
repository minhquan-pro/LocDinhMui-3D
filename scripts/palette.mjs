// Trích bảng màu ảnh (kiểu node-vibrant) + dựng scheme nền/accent/mực, dùng chung cho lich-colors và gallery-colors
import { execFileSync } from 'node:child_process'
import { contrastRatio } from '../src/lib/contrast.js'
import { oklchToHex, rgbToOklch } from '../src/lib/oklch.js'

export const INK_LIGHT = '#2B1D14' // chữ trên nền sáng
export const INK_DARK = '#FFF4E0' // chữ trên nền tối
const PAPER = '#fdf8ea' // giấy tờ lịch: chữ trên dải băng accent khi nền sáng
const W = 64
const H = 80

export function pixels(file) {
  return execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `scale=${W}:${H}`, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {
    maxBuffer: 1 << 24,
  })
}

// Kiểu node-vibrant: gom màu theo ô 5 bit/kênh, mỗi swatch chọn ô gần đích (L, C) nhất, có cộng điểm độ phổ biến

export function palette(buf, [hMin, hMax] = [0, 360]) {
  const boxes = new Map()
  for (let i = 0; i < buf.length; i += 3) {
    const key = ((buf[i] >> 3) << 10) | ((buf[i + 1] >> 3) << 5) | (buf[i + 2] >> 3)
    const b = boxes.get(key) ?? { n: 0, r: 0, g: 0, b: 0 }
    b.n++, (b.r += buf[i]), (b.g += buf[i + 1]), (b.b += buf[i + 2])
    boxes.set(key, b)
  }
  const sw = [...boxes.values()].map((b) => ({ n: b.n, lch: rgbToOklch([b.r / b.n, b.g / b.n, b.b / b.n]) }))
  const maxN = Math.max(...sw.map((s) => s.n))
  const pick = (tL, tC, okC) =>
    sw
      .filter((s) => okC(s.lch[1]) && s.n > 1)
      .reduce(
        (best, s) => {
          const score = 3 * (1 - Math.abs(s.lch[1] - tC) / 0.2) + 6.5 * (1 - Math.abs(s.lch[0] - tL)) + 0.5 * (s.n / maxN)
          return score > best.score ? { score, lch: s.lch } : best
        },
        { score: -Infinity, lch: null },
      ).lch
  // dominant: hue có tổng "khối lượng" lớn nhất (số điểm ảnh) theo rổ 15°, bỏ qua màu gần xám
  const hueMass = new Array(24).fill(0)
  for (const s of sw) if (s.lch[1] > 0.03 && s.lch[2] >= hMin && s.lch[2] < hMax) hueMass[Math.floor(s.lch[2] / 15) % 24] += s.n
  const bin = hueMass.indexOf(Math.max(...hueMass))
  const dominant = sw.filter((s) => Math.floor(s.lch[2] / 15) % 24 === bin).sort((a, b) => b.n - a.n)[0].lch
  return {
    dominant,
    vibrant: pick(0.65, 0.2, (c) => c > 0.08) ?? dominant,
    muted: pick(0.6, 0.05, (c) => c < 0.1),
    darkMuted: pick(0.3, 0.04, (c) => c < 0.1),
    lightMuted: pick(0.88, 0.04, (c) => c < 0.1),
  }
}

// Đẩy L theo hướng dir tới khi ok(hex) hoặc chạm biên
export function nudgeL(lch, dir, ok) {
  let [L, C, Hh] = lch
  while (!ok(oklchToHex([L, C, Hh])) && L > 0.02 && L < 0.98) L += dir * 0.005
  return [L, C, Hh]
}

export const round = ([L, C, Hh]) => [+L.toFixed(3), +C.toFixed(3), +Hh.toFixed(1)]

export function scheme(pal, dark, lightL = 0.92) {
  const hue = pal.dominant[2]
  const ink = dark ? INK_DARK : INK_LIGHT
  const C = Math.min(0.06, Math.max(0.03, pal.dominant[1] * 0.35))
  let bg = dark ? [0.22, 0.05, hue] : [lightL, C, hue]
  bg = nudgeL(bg, dark ? -1 : 1, (hex) => contrastRatio(hex, ink) >= 4.5)
  const bgHex = oklchToHex(bg)
  // Dải băng nằm trên giấy: nền sáng → chữ giấy trên accent đậm; nền tối → chữ mực trên accent sáng
  const bandInk = dark ? INK_LIGHT : PAPER
  const accent = nudgeL([pal.vibrant[0], Math.min(pal.vibrant[1], 0.2), pal.vibrant[2]], dark ? 1 : -1, (hex) => contrastRatio(hex, bgHex) >= 3 && contrastRatio(hex, bandInk) >= 4.5)
  return { bg: round(bg), bgDeep: round([bg[0] - 0.08, bg[1], bg[2]]), accent: round(accent), ink }
}

