const vnDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' })

export function vnDateKey(nowMs) {
  return vnDate.format(nowMs)
}

const dayNumber = (key) => Date.parse(`${key}T00:00:00Z`) / 86400000

export function upcomingIndex(items, key) {
  return items.findIndex((m) => m.date >= key)
}

// Dòng nhắc trên tờ "Hôm nay"
export function todayLine(items, key) {
  const next = upcomingIndex(items, key)
  if (next === -1) return 'Tết Đinh Mùi đã qua'
  const m = items[next]
  if (m.date === key) return `Hôm nay là ${m.title}`
  const d = dayNumber(m.date) - dayNumber(key)
  return next === 0 ? `Còn ${d} ngày nữa là tiễn ông Táo` : `Còn ${d} ngày nữa tới ${m.title}`
}

const clamp01 = (x) => Math.min(Math.max(x, 0), 1)
export const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

// p = số tờ đã xé, liên tục theo cuộn (0..n). Tờ i bị xé trong khoảng p ∈ [i+0.1, i+0.9];
// p nguyên là lúc nghỉ: tờ p nằm trên cùng, chưa bị đụng tới.
export const tearOf = (p, i) => clamp01((p - i - 0.1) / 0.8)

// Tư thế tờ đang xé ở tiến độ t: mép dưới bị kéo về phía người xem (rotateX dương quanh gáy), rồi rời gáy, xoay và rơi chéo, mờ dần.
export function tearPose(t, dir) {
  const bend = smoothstep(0, 0.4, t)
  const fall = smoothstep(0.32, 1, t)
  return {
    rx: bend * 32 + fall * 25,
    x: dir * fall * 38,
    y: fall * fall * 135 + bend * 4,
    rz: dir * (bend * 3 + fall * 24),
    opacity: 1 - smoothstep(0.62, 1, t),
    shade: bend * (1 - fall),
  }
}
