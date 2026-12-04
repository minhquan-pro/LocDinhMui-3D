import { describe, it, expect } from 'vitest'
import { scatter, parallaxOffset, PETALS, petalDrops } from './layout.js'

describe('scatter', () => {
  const points = Array.from({ length: 30 }, (_, i) => [i * 10, i * 5])

  it('keeps every point and is deterministic', () => {
    const a = scatter(points, 3)
    expect(a).toHaveLength(30)
    expect(a).toEqual(scatter(points, 3))
    expect(a[4]).toMatchObject({ x: 40, y: 20 })
  })

  it('varies rotation and size within bounds', () => {
    const a = scatter(points, 3)
    a.forEach(({ rotate, scale }) => {
      expect(rotate).toBeGreaterThanOrEqual(0)
      expect(rotate).toBeLessThan(72)
      expect(scale).toBeGreaterThanOrEqual(0.7)
      expect(scale).toBeLessThanOrEqual(1.25)
    })
    expect(new Set(a.map((p) => p.rotate)).size).toBeGreaterThan(20)
  })

  it('turns some points into buds', () => {
    const buds = scatter(points, 3).filter((p) => p.bud).length
    expect(buds).toBeGreaterThan(2)
    expect(buds).toBeLessThan(15)
  })
})

describe('parallaxOffset', () => {
  it('is zero at the centre and ±1 at the edges', () => {
    expect(parallaxOffset(500, 300, 1000, 600)).toEqual([0, 0])
    expect(parallaxOffset(0, 0, 1000, 600)).toEqual([-1, -1])
    expect(parallaxOffset(1000, 600, 1000, 600)).toEqual([1, 1])
  })
})

describe('petalDrops', () => {
  it('drops at most 12 petals and keeps them out of the middle half', () => {
    const drops = petalDrops(4)
    expect(drops).toHaveLength(PETALS)
    expect(PETALS).toBeLessThanOrEqual(12)
    drops.forEach(({ left }) => expect(left < 25 || left > 75).toBe(true))
  })
})
