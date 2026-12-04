export const CARP_LOOP = 3.6
const SWIM = 2
const FLY = 1.2

export function carpPose(time) {
  const t = time % CARP_LOOP
  if (t < SWIM) {
    const k = t / SWIM
    return { x: Math.sin(k * Math.PI * 2) * 8, y: -26 + k * 40, rz: Math.cos(k * Math.PI * 2) * 0.35, s: Math.min(1, t / 0.3) }
  }
  if (t < SWIM + FLY) {
    const p = (t - SWIM) / FLY
    return { x: 0, y: 14 + p * p * 520, rz: 0, s: 1 - p ** 3 }
  }
  return { x: 0, y: 0, rz: 0, s: 0 }
}
