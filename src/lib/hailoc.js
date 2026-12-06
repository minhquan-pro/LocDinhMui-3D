// Hình học cây mai (viewBox 900×1000) dùng chung cho SVG và các bao HTML treo trên cành.
export const TREE_W = 900
export const TREE_H = 1000

// Mỗi cành là một lớp đung đưa riêng quanh gốc cành (base); bao treo tại [x, y] với sợi chỉ dài `str`.
// phone: false → ẩn trên mobile (các bao ở mép ngoài, cây bị cắt hai bên)
export const BRANCHES = [
  { base: [445, 640], d: 'M445 640C380 610 300 600 220 585S100 540 60 500M230 588C215 560 205 540 200 515', dur: 7.2, bao: [[300, 600, 60], [130, 552, 80, false]] },
  { base: [450, 520], d: 'M450 520C400 470 330 445 260 410S140 350 90 330M300 430C280 400 270 380 262 352', dur: 6.4, bao: [[330, 445, 70], [165, 368, 55, false]] },
  { base: [455, 430], d: 'M455 430C410 360 380 300 340 240S270 150 240 118M372 290C340 280 320 268 300 250', dur: 5.8, bao: [[362, 282, 52], [262, 158, 58]] },
  { base: [455, 410], d: 'M455 410C470 330 470 280 452 210S455 100 470 56M462 260C490 240 505 225 520 200', dur: 6.9, bao: [[466, 250, 44], [452, 108, 40]] },
  { base: [458, 430], d: 'M458 430C520 370 560 310 610 260S690 170 720 128M590 280C620 290 640 300 660 318', dur: 6.1, bao: [[582, 288, 56], [690, 172, 50]] },
  { base: [445, 560], d: 'M445 560C520 500 580 480 660 450S780 400 830 380M640 458C660 430 670 410 676 386', dur: 7.6, bao: [[602, 478, 70], [782, 402, 60, false]] },
  { base: [440, 690], d: 'M440 690C510 670 580 662 660 640S780 590 840 560M700 630C720 650 740 660 764 664', dur: 6.6, bao: [[560, 664, 55], [760, 606, 70, false]] },
]

// Hoa mai (x, y, góc, cỡ, nụ?) rải dọc mỗi cành, sinh tất định để mỗi lần tải trang cây giống nhau
function seeded(seed) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

function pointOn(d, t) {
  // Lấy điểm gần đúng trên đường cong bằng cách nội suy giữa các toạ độ số trong path
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number)
  const pts = []
  for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]])
  const k = Math.min(pts.length - 1.001, t * (pts.length - 1))
  const i = Math.floor(k)
  const f = k - i
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]
}

const rand = seeded(27)
export const FLOWERS = BRANCHES.map((b) =>
  Array.from({ length: 11 }, () => {
    const [x, y] = pointOn(b.d, 0.15 + rand() * 0.85)
    return { x: x + (rand() - 0.5) * 34, y: y + (rand() - 0.5) * 30, rotate: rand() * 72, scale: 1.1 + rand() * 0.9, bud: rand() < 0.28 }
  }),
)

export const SLOTS = BRANCHES.flatMap((b, branch) => b.bao.map(([x, y, str, phone = true]) => ({ branch, x, y, str, phone })))

// Mẫu bao cho từng chỗ treo: xen kẽ, mẫu đang chọn chiếm mọi chỗ chẵn (≈ một nửa cây)
export function slotThemes(count, selected, total = 4) {
  const others = Array.from({ length: total }, (_, i) => i).filter((i) => i !== selected)
  return Array.from({ length: count }, (_, i) => (i % 2 === 0 ? selected : others[(i >> 1) % others.length]))
}

// Quỹ đạo rơi của bao vừa hái (px, so với vị trí trên cành): nảy nhẹ lên, rơi theo trọng lực, xoay, chạm đích thì nảy nhỏ.
export function dropKeyframes(dx, dy, steps = 14) {
  const hop = -Math.min(60, Math.abs(dy) * 0.15)
  const frames = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    // Parabol qua (0,0) → đỉnh hop → (1,dy)
    const y = hop * 4 * t * (1 - t) + dy * t * t
    const x = dx * (1 - (1 - t) ** 2)
    frames.push({ transform: `translate(${x}px, ${y}px) rotate(${Math.sin(t * Math.PI * 1.5) * 28}deg) scale(${1 + t * 0.6})`, offset: t * 0.88 })
  }
  frames.push({ transform: `translate(${dx}px, ${dy - 14}px) rotate(-4deg) scale(1.6)`, offset: 0.94 })
  frames.push({ transform: `translate(${dx}px, ${dy}px) rotate(0deg) scale(1.6)`, offset: 1 })
  return frames
}
