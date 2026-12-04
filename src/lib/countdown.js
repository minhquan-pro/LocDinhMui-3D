export const TET_MS = Date.parse('2027-02-06T00:00:00+07:00')

export function getCountdown(nowMs, targetMs = TET_MS) {
  const left = Math.floor((targetMs - nowMs) / 1000)
  if (left <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true }
  return {
    days: Math.floor(left / 86400),
    hours: Math.floor((left % 86400) / 3600),
    minutes: Math.floor((left % 3600) / 60),
    seconds: left % 60,
    done: false,
  }
}
