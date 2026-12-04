const vnDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit' })

export function vnDateKey(nowMs) {
  return vnDate.format(nowMs)
}

const dayNumber = (key) => Date.parse(`${key}T00:00:00Z`) / 86400000

export function upcomingIndex(items, key) {
  return items.findIndex((m) => m.date >= key)
}

export function todayPosition(items, key) {
  const next = upcomingIndex(items, key)
  if (next === -1) return items.length - 0.5
  if (items[next].date === key) return next
  if (next === 0) return -0.5
  const prev = next - 1
  const span = dayNumber(items[next].date) - dayNumber(items[prev].date)
  return prev + (dayNumber(key) - dayNumber(items[prev].date)) / span
}
