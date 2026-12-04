import { describe, it, expect } from 'vitest'
import { screenToWorld, hoverOffset, fitEnvelope } from './anchor.js'

const viewport = { width: 1440, height: 900 }
const camera = { fov: 35, z: 6 }

describe('screenToWorld', () => {
  it('maps the screen centre to the origin', () => {
    const [x, y] = screenToWorld({ x: 720, y: 450 }, viewport, camera)
    expect(x).toBeCloseTo(0, 5)
    expect(y).toBeCloseTo(0, 5)
  })

  it('maps the top-left corner to the edge of the view at depth 0', () => {
    const [x, y] = screenToWorld({ x: 0, y: 0 }, viewport, camera)
    expect(x).toBeCloseTo(-3.027, 2)
    expect(y).toBeCloseTo(1.892, 2)
  })

  it('shrinks the view for objects closer to the camera', () => {
    const [, far] = screenToWorld({ x: 0, y: 0 }, viewport, camera, 0)
    const [, near] = screenToWorld({ x: 0, y: 0 }, viewport, camera, 3)
    expect(near).toBeCloseTo(far / 2, 5)
  })
})

describe('hoverOffset', () => {
  it('moves toward the target without overshooting', () => {
    const next = hoverOffset([0, 0], [1, -2], 0.1)
    expect(next[0]).toBeGreaterThan(0)
    expect(next[0]).toBeLessThan(1)
    expect(next[1]).toBeLessThan(0)
    expect(next[1]).toBeGreaterThan(-2)
  })

  it('returns home when the target is cleared and never crosses zero', () => {
    let o = [1, -1]
    for (let i = 0; i < 200; i++) {
      o = hoverOffset(o, null, 1 / 60)
      expect(o[0]).toBeGreaterThanOrEqual(0)
      expect(o[1]).toBeLessThanOrEqual(0)
    }
    expect(o[0]).toBeCloseTo(0, 3)
    expect(o[1]).toBeCloseTo(0, 3)
  })

  it('stays put when no time passes', () => {
    expect(hoverOffset([0.5, 0.5], [2, 2], 0)).toEqual([0.5, 0.5])
  })
})

describe('fitEnvelope', () => {
  const viewport = { width: 1000, height: 800 }
  const camera = { fov: 35, z: 6 }
  it('centres on the rect and fits the 1×2 envelope inside it', () => {
    const { x, y, scale } = fitEnvelope({ left: 450, top: 300, width: 100, height: 200 }, viewport, camera)
    expect(x).toBeCloseTo(0, 5)
    expect(y).toBeCloseTo(0, 5)
    const perPx = (2 * Math.tan((35 * Math.PI) / 360) * 6) / 800
    expect(scale * 2 * 1.05).toBeLessThanOrEqual(200 * perPx + 1e-9)
    expect(scale * 1.15).toBeLessThanOrEqual(100 * perPx + 1e-9)
  })
})
