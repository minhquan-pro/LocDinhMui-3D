const FIREWORK_COLORS = ['#ffd23f', '#e8b64c', '#ff4d5e', '#ff8fab', '#ffb3c6']

export function nextLaunch(rng, mobile = false) {
  return mobile ? 5 + rng() * 3 : 3 + rng() * 2
}
const CONFETTI_COLORS = ['#c8102e', '#e8b64c', '#ffd23f', '#f48fb1', '#18a497', '#fff4e0']
const GRAVITY = 140

export function spawnFirework(x, y, rng, count = 70) {
  const color = FIREWORK_COLORS[Math.floor(rng() * FIREWORK_COLORS.length)]
  return Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2 + rng() * 0.2
    const speed = 140 + rng() * 130
    const life = 1.3 + rng() * 0.7
    return { kind: 'spark', x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life, maxLife: life, drag: 0.9, size: 2.4, color }
  })
}

const SHOW = [
  [0.25, 0.26],
  [0.5, 0.16],
  [0.75, 0.3],
]

export function spawnShow(width, height, rng) {
  return SHOW.flatMap(([fx, fy]) => spawnFirework(width * (fx + (rng() - 0.5) * 0.08), height * fy, rng))
}

export function spawnConfetti(x, y, rng, count = 80, colors = CONFETTI_COLORS) {
  return Array.from({ length: count }, () => {
    const a = -Math.PI / 2 + (rng() - 0.5) * 1.8
    const speed = 380 + rng() * 420
    const life = 1.8 + rng() * 1.2
    return {
      kind: 'confetti',
      x,
      y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed,
      life,
      maxLife: life,
      drag: 1.2,
      w: 6 + rng() * 6,
      h: 3 + rng() * 4,
      rot: rng() * Math.PI,
      vr: (rng() - 0.5) * 12,
      color: colors[Math.floor(rng() * colors.length)],
    }
  })
}

export function stepParticles(list, dt, gravity = GRAVITY) {
  const out = []
  for (const p of list) {
    const life = p.life - dt
    if (life <= 0) continue
    const keep = 1 - Math.min(1, p.drag * dt)
    const vx = p.vx * keep
    const vy = p.vy * keep + gravity * dt
    out.push({ ...p, life, vx, vy, x: p.x + vx * dt, y: p.y + vy * dt, rot: (p.rot ?? 0) + (p.vr ?? 0) * dt })
  }
  return out
}

export function tickSky(sky, dt, { running, rng, width, height, mobile = false }) {
  let particles = stepParticles(sky.particles, dt)
  let timer = sky.timer
  if (running) {
    timer -= dt
    if (timer <= 0) {
      particles = particles.concat(spawnFirework(width * (0.1 + rng() * 0.8), height * (0.12 + rng() * 0.33), rng, mobile ? 45 : 70))
      timer = nextLaunch(rng, mobile)
    }
  }
  return { particles, timer }
}
