// Toán cho #chon-mau: tiến độ cuộn → mẫu đang hiện, mức "rót màu", đường sóng.

export function smoothstep(a, b, x) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// p ∈ [0, n-1]: phần nguyên là mẫu dưới, phần lẻ là mức dâng của mẫu kế (có vùng nghỉ 15% mỗi đầu để snap êm)
export function pourState(p, n, out = {}) {
  const last = n - 1
  const q = Math.min(last, Math.max(0, p))
  out.cur = Math.min(Math.floor(q), last)
  out.next = Math.min(out.cur + 1, last)
  out.t = out.cur === last ? 0 : smoothstep(0.15, 0.85, q - out.cur)
  return out
}

// Mẫu "đang chọn" đổi khi lớp màu mới dâng quá nửa; có trễ ±h quanh 0.5 để không nhấp nháy ở ranh giới
export function shownIndex({ cur, next, t }, prev = -1, h = 0.03) {
  if (prev === cur) return t >= 0.5 + h ? next : cur
  if (prev === next) return t <= 0.5 - h ? cur : next
  return t >= 0.5 ? next : cur
}

// Nhịp chuyển mẫu theo t (0→1): chữ cũ ra 0–0.45, lặng 0.45–0.55 (đổi màu chữ), chữ mới vào 0.55–1.
// Khối r: 0 nhãn, 1 tiêu đề, 2 mô tả, 3 lời chúc, 4 thang chấm, 5 "Hợp với"
export const TEXT_BLOCKS = 6
// Ra: khối dưới đi trước (theo sóng dâng từ đáy), mỗi khối lệch 0.03, xong hết trước 0.45
export const textOut = (t, r) => {
  const s = 0.03 * (TEXT_BLOCKS - 1 - r)
  return smoothstep(s, s + 0.3, t)
}
export const textIn = (t, r) => smoothstep(0.55 + 0.03 * r, 0.85 + 0.03 * r, t)
export const inkMix = (t) => smoothstep(0.45, 0.55, t)

// Màu rót phủ kín trước khoảng lặng để chữ mới luôn hiện trên nền mới
export const pourFill = (t) => Math.min(1, t / 0.55)

// Bao lật 180° quanh Y trong t 0.2–0.8 (easeInOutSine), nghiêng Z tối đa 6° ở giữa.
// Qua 90° (cạnh bao hướng camera) góc nhảy −π để mặt trước của mẫu mới quay ra: e ≥ 0.5 là mẫu mới.
const TILT = (6 * Math.PI) / 180
export function flipPose(t) {
  const u = Math.min(1, Math.max(0, (t - 0.2) / 0.6))
  const e = (1 - Math.cos(Math.PI * u)) / 2
  return { e, angle: (e < 0.5 ? e : e - 1) * Math.PI, tilt: Math.sin(Math.PI * e) * TILT }
}

// Thời lượng cuộn tới mẫu: 0.9s cho 1 bước, +0.35s mỗi bước thêm, tối đa 1.8s
export const pickDuration = (steps) => Math.min(1.8, 0.9 + 0.35 * Math.max(0, steps - 1))

export const snapTarget = (progress, n) => Math.round(progress * (n - 1)) / (n - 1)

export const segmentScroll = (start, end, i, n) => start + ((end - start) * i) / (n - 1)

// Mép sóng: dưới đáy khi t = 0, vượt hẳn mép trên khi t = 1
export const waveLevel = (t, h, amp) => h + amp * 2 - t * (h + amp * 4)

export function waveY(x, w, level, time, phase, amp) {
  const u = (x / w) * Math.PI * 2
  return level + amp * (0.55 * Math.sin(u * 1.3 + time * 1.6 + phase) + 0.3 * Math.sin(u * 2.7 - time * 2.3 + phase * 1.7) + 0.15 * Math.sin(u * 5.1 + time * 3.1))
}

// Path đóng phủ từ mép sóng xuống đáy (px), dùng cho cả clip-path: path() và <path d>
export function wavePath(w, h, level, time, phase, amp, segs = 24) {
  let d = `M0 ${h} L0 ${waveY(0, w, level, time, phase, amp).toFixed(1)}`
  for (let i = 1; i <= segs; i++) {
    const x = (w * i) / segs
    d += ` L${x.toFixed(1)} ${waveY(x, w, level, time, phase, amp).toFixed(1)}`
  }
  return `${d} L${w} ${h} Z`
}

export function mixHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16)
  const pb = parseInt(b.slice(1), 16)
  const ch = (s) => Math.round(((pa >> s) & 255) + (((pb >> s) & 255) - ((pa >> s) & 255)) * t)
  return `rgb(${ch(16)} ${ch(8)} ${ch(0)})`
}

// Vòng tròn mép gợn cho clip-path (hero: màu mẫu mới toả từ chỗ bấm)
export function wobblyCircle(x, y, r, time, wobble = 0.04, points = 40) {
  let d = ''
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2
    const rr = r * (1 + wobble * Math.sin(a * 7 + time * 6) + wobble * 0.5 * Math.sin(a * 3 - time * 4))
    d += `${i ? ', ' : ''}${(x + Math.cos(a) * rr).toFixed(1)}px ${(y + Math.sin(a) * rr).toFixed(1)}px`
  }
  return `polygon(${d})`
}
