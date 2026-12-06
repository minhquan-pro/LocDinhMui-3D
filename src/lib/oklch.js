// OKLCH <-> sRGB hex (công thức Björn Ottosson). Màu lưu dạng [L, C, H] (H theo độ).
const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

export function rgbToOklch([r8, g8, b8]) {
  const [r, g, b] = [r8, g8, b8].map((c) => toLin(c / 255))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360]
}

export const hexToOklch = (hex) => {
  const n = parseInt(hex.slice(1), 16)
  return rgbToOklch([(n >> 16) & 255, (n >> 8) & 255, n & 255])
}

function oklchToLinear([L, C, H]) {
  const h = (H * Math.PI) / 180
  const [a, b] = [C * Math.cos(h), C * Math.sin(h)]
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
}

// Ngoài gamut sRGB thì giảm C (giữ L, H) cho tới khi vừa
export function oklchToHex([L, C, H]) {
  let c = C
  let lin = oklchToLinear([L, c, H])
  while (c > 0 && lin.some((v) => v < -1e-4 || v > 1 + 1e-4)) lin = oklchToLinear([L, (c = Math.max(0, c - 0.002)), H])
  return '#' + lin.map((v) => Math.round(toGam(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('')
}

// Nội suy trong OKLCH, hue đi đường ngắn nhất; th cho phép hue chạy nhanh/chậm hơn L, C
export function mixOklch(a, b, t, th = t) {
  const dh = ((b[2] - a[2] + 540) % 360) - 180
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (a[2] + dh * th + 360) % 360]
}

export const cssOklch = ([L, C, H]) => `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${H.toFixed(1)})`

// Nội suy cả bộ màu (bg/bgDeep/accent) giữa hai mục a → b theo t; mực chỉ đổi ở giữa.
// Sáng ↔ tối: hue về phía mục tối trong nửa đầu, giữa chừng là xanh chạng vạng thay vì xám lục.
export function mixScheme(a, b, t) {
  const toDark = b.bg[0] < a.bg[0]
  const th = Math.abs(a.bg[0] - b.bg[0]) > 0.3 ? (toDark ? Math.min(1, 2 * t) : Math.max(0, 2 * t - 1)) : t
  const mix = (key) => mixOklch(a[key], b[key], t, th)
  return { bg: mix('bg'), bgDeep: mix('bgDeep'), accent: mix('accent'), ink: (t < 0.5 ? a : b).ink }
}
