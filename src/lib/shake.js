export function createShakeDetector({ threshold = 15, cooldownMs = 1500 } = {}) {
  let last = null
  let firedAt = -Infinity
  return (accel, now) => {
    if (!accel || accel.x == null || accel.y == null || accel.z == null) return false
    const prev = last
    last = accel
    if (!prev) return false
    const delta = Math.hypot(accel.x - prev.x, accel.y - prev.y, accel.z - prev.z)
    if (delta < threshold || now - firedAt < cooldownMs) return false
    firedAt = now
    return true
  }
}
