import { describe, it, expect } from 'vitest'
import { LEAF_DARK, LEAF_LIGHT, LAT, drawLeaf, drawCrossSection, cutPieces, tetBands } from './leaf.js'

function fakeCtx() {
  const calls = []
  const stops = []
  const ctx = new Proxy(
    {},
    {
      get: (target, key) => {
        if (key in target) return target[key]
        if (key === 'createLinearGradient' || key === 'createRadialGradient') {
          return () => ({ addColorStop: (o, c) => stops.push(c) })
        }
        return (...args) => calls.push([key, ...args])
      },
      set: (target, key, value) => {
        target[key] = value
        calls.push(['set', key, value])
        return true
      },
    },
  )
  return { ctx, calls, stops }
}

describe('drawLeaf', () => {
  it('paints the dong leaf gradient from dark to light green', () => {
    const { ctx, stops } = fakeCtx()
    drawLeaf(ctx, 256, 256)
    expect(stops).toContain(LEAF_DARK)
    expect(stops).toContain(LEAF_LIGHT)
    expect(LEAF_DARK).toBe('#2F6B2F')
    expect(LEAF_LIGHT).toBe('#4E8B3A')
  })

  it('is deterministic for the same seed', () => {
    const a = fakeCtx()
    const b = fakeCtx()
    drawLeaf(a.ctx, 256, 256, 7)
    drawLeaf(b.ctx, 256, 256, 7)
    expect(JSON.stringify(a.calls)).toBe(JSON.stringify(b.calls))
  })

  it('draws diagonal veins', () => {
    const { ctx, calls } = fakeCtx()
    drawLeaf(ctx, 256, 256)
    const lines = calls.filter(([k]) => k === 'lineTo')
    expect(lines.length).toBeGreaterThan(8)
  })
})

describe('drawCrossSection', () => {
  it.each(['square', 'round'])('shows rice, mung bean and pork layers for %s', (shape) => {
    const { ctx, calls } = fakeCtx()
    drawCrossSection(ctx, 256, 256, shape)
    const fills = calls.filter(([k, key]) => k === 'set' && key === 'fillStyle').map(([, , v]) => v)
    expect(fills).toEqual(expect.arrayContaining(['#F4EEDC', '#E6C34A', '#D98A8A']))
  })
})

describe('cutPieces', () => {
  it('keeps the four pieces together when whole', () => {
    const pieces = cutPieces('chung', 0)
    expect(pieces).toHaveLength(4)
    pieces.forEach((p) => expect(p.gap).toBeLessThan(0.01))
    expect(pieces.map((p) => p.rotationY)).toEqual([0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2])
  })

  it('pulls the pieces apart when cut', () => {
    cutPieces('chung', 1).forEach((p) => expect(p.gap).toBeGreaterThan(0.1))
  })

  it('spreads banh tet slices symmetrically along its length', () => {
    const whole = cutPieces('tet', 0).map((p) => p.x)
    const cut = cutPieces('tet', 1).map((p) => p.x)
    expect(whole.reduce((a, b) => a + b, 0)).toBeCloseTo(0)
    expect(cut.reduce((a, b) => a + b, 0)).toBeCloseTo(0)
    expect(cut[3] - cut[0]).toBeGreaterThan(whole[3] - whole[0] + 0.3)
  })
})

describe('tetBands', () => {
  it('places evenly spaced bands inside the roll', () => {
    const bands = tetBands(6, 1.4)
    expect(bands).toHaveLength(6)
    expect(bands[0]).toBeGreaterThan(-0.7)
    expect(bands[5]).toBeLessThan(0.7)
    expect(bands[1] - bands[0]).toBeCloseTo(bands[5] - bands[4])
  })

  it('exports the bamboo strip colour', () => {
    expect(LAT).toBe('#E9DDB5')
  })
})
