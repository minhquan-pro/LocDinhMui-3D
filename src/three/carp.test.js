import { describe, it, expect } from 'vitest'
import { CARP_LOOP, carpPose } from './carp.js'

describe('carpPose', () => {
  it('pops in, swims up inside the card, then flies off and rests', () => {
    expect(carpPose(0).s).toBe(0)
    expect(carpPose(1).s).toBe(1)
    expect(Math.abs(carpPose(1.5).y)).toBeLessThan(30)
    expect(carpPose(3).y).toBeGreaterThan(300)
    expect(carpPose(3.19).s).toBeLessThan(0.05)
    expect(carpPose(3.4).s).toBe(0)
  })

  it('only ever moves upward within one loop', () => {
    let last = -Infinity
    for (let t = 0; t < 3.2; t += 0.05) {
      expect(carpPose(t).y).toBeGreaterThanOrEqual(last)
      last = carpPose(t).y
    }
  })

  it('repeats every loop', () => {
    const a = carpPose(1.2)
    const b = carpPose(1.2 + CARP_LOOP)
    for (const key of Object.keys(a)) expect(b[key]).toBeCloseTo(a[key], 6)
  })
})
