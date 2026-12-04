import { describe, it, expect } from 'vitest'
import { spawnFirework, spawnConfetti, spawnShow, stepParticles, tickSky, nextLaunch } from './particles.js'

const rng = () => 0.5

describe('spawn', () => {
  it('creates a firework of the requested size around its centre', () => {
    const list = spawnFirework(100, 50, rng, 40)
    expect(list).toHaveLength(40)
    for (const p of list) {
      expect(p.x).toBe(100)
      expect(p.y).toBe(50)
      expect(p.life).toBeGreaterThan(0)
    }
  })

  it('fires a show of three fireworks above the rooftops', () => {
    const list = spawnShow(800, 600, rng)
    expect(new Set(list.map((p) => p.x)).size).toBe(3)
    expect(list.every((p) => p.y < 600 * 0.45)).toBe(true)
  })

  it('throws confetti upward', () => {
    const list = spawnConfetti(0, 0, Math.random, 80)
    expect(list).toHaveLength(80)
    expect(list.every((p) => p.vy < 0)).toBe(true)
  })
})

describe('stepParticles', () => {
  it('ages, moves and pulls particles down', () => {
    const [p] = stepParticles([{ x: 0, y: 0, vx: 10, vy: 0, life: 1, maxLife: 1, drag: 0 }], 0.1, 100)
    expect(p.life).toBeCloseTo(0.9, 5)
    expect(p.vy).toBeCloseTo(10, 5)
    expect(p.x).toBeCloseTo(1, 5)
    expect(p.y).toBeGreaterThan(0)
  })

  it('drops particles whose life ran out', () => {
    const list = stepParticles(
      [
        { x: 0, y: 0, vx: 0, vy: 0, life: 0.05, maxLife: 1, drag: 0 },
        { x: 0, y: 0, vx: 0, vy: 0, life: 2, maxLife: 2, drag: 0 },
      ],
      0.1,
      0,
    )
    expect(list).toHaveLength(1)
  })
})

describe('tickSky', () => {
  const size = { width: 800, height: 600 }

  it('launches a firework once the timer runs out while visible', () => {
    const next = tickSky({ particles: [], timer: 0.01 }, 0.02, { running: true, rng, ...size })
    expect(next.particles.length).toBeGreaterThan(0)
    expect(next.timer).toBeCloseTo(nextLaunch(rng), 5)
    expect(next.particles.every((p) => p.y <= size.height * 0.45)).toBe(true)
  })

  it('waits 3-5s between fireworks, longer on mobile', () => {
    expect(nextLaunch(() => 0)).toBe(3)
    expect(nextLaunch(() => 0.999)).toBeLessThan(5)
    expect(nextLaunch(() => 0, true)).toBeGreaterThanOrEqual(5)
  })

  it('never launches while the section is off screen, but lets old sparks finish', () => {
    const spark = { x: 0, y: 0, vx: 0, vy: 0, life: 1, maxLife: 1, drag: 0 }
    const next = tickSky({ particles: [spark], timer: 0 }, 0.1, { running: false, rng, ...size })
    expect(next.particles).toHaveLength(1)
    expect(next.particles[0].life).toBeCloseTo(0.9, 5)
  })
})
