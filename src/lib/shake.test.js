import { describe, it, expect } from 'vitest'
import { createShakeDetector } from './shake.js'

describe('createShakeDetector', () => {
  it('fires on a sharp change, then waits out the cooldown', () => {
    const shake = createShakeDetector({ threshold: 15, cooldownMs: 1500 })
    expect(shake({ x: 0, y: 9.8, z: 0 }, 0)).toBe(false)
    expect(shake({ x: 1, y: 9.5, z: 0.5 }, 50)).toBe(false)
    expect(shake({ x: 18, y: 2, z: 4 }, 100)).toBe(true)
    expect(shake({ x: -15, y: 9, z: -3 }, 600)).toBe(false)
    expect(shake({ x: 16, y: 1, z: 5 }, 1700)).toBe(true)
  })

  it('ignores readings with missing axes', () => {
    const shake = createShakeDetector()
    expect(shake({ x: null, y: null, z: null }, 0)).toBe(false)
    expect(shake(null, 10)).toBe(false)
  })
})
