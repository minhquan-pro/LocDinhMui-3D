const MAX_STEP = 1 / 30

export function stepPendulum(state, dt, force, { stiffness = 18, damping = 2.2, maxAngle = 0.6 } = {}) {
  if (dt <= 0) return state
  let { angle, velocity } = state
  let left = dt
  while (left > 0) {
    const h = Math.min(left, MAX_STEP)
    velocity += (-stiffness * angle - damping * velocity + force) * h
    angle += velocity * h
    if (Math.abs(angle) > maxAngle) {
      angle = Math.sign(angle) * maxAngle
      velocity *= -0.3
    }
    left -= h
  }
  return { angle, velocity }
}
