import { describe, it, expect } from 'vitest'
import { stepPendulum } from './physics.js'

const run = (state, seconds, force = 0, opts) => {
  let s = state
  for (let i = 0; i < seconds * 60; i++) s = stepPendulum(s, 1 / 60, force, opts)
  return s
}

describe('stepPendulum', () => {
  it('settles back to rest without any force', () => {
    const s = run({ angle: 0.5, velocity: 0 }, 10)
    expect(Math.abs(s.angle)).toBeLessThan(0.01)
    expect(Math.abs(s.velocity)).toBeLessThan(0.05)
  })

  it('swings toward the push', () => {
    const s = stepPendulum({ angle: 0, velocity: 0 }, 1 / 60, 5)
    expect(s.angle).toBeGreaterThan(0)
  })

  it('never swings past the limit under a huge push', () => {
    let s = { angle: 0, velocity: 0 }
    for (let i = 0; i < 600; i++) {
      s = stepPendulum(s, 1 / 60, i % 120 < 60 ? 5000 : -5000, { maxAngle: 0.6 })
      expect(Math.abs(s.angle)).toBeLessThanOrEqual(0.6)
    }
  })

  it('does nothing when no time passes', () => {
    expect(stepPendulum({ angle: 0.3, velocity: 1 }, 0, 100)).toEqual({ angle: 0.3, velocity: 1 })
  })

  it('survives a long frame hitch without exploding', () => {
    const s = stepPendulum({ angle: 0.2, velocity: 0 }, 2, 0)
    expect(Number.isFinite(s.angle)).toBe(true)
    expect(Math.abs(s.angle)).toBeLessThanOrEqual(0.6)
  })
})
