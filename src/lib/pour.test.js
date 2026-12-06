import { describe, it, expect } from 'vitest'
import { flipPose, inkIndex, pourFill, textIn, textOut, TEXT_BLOCKS, wobblyCircle, mixHex, pickDuration, pourState, segmentScroll, shownIndex, snapTarget, waveLevel, wavePath } from './pour.js'

describe('pour', () => {
  it('maps scroll to the shown theme with rest zones around each snap point', () => {
    expect(pourState(0, 4)).toEqual({ cur: 0, next: 1, t: 0 })
    expect(pourState(0.1, 4).t).toBe(0)
    expect(pourState(0.5, 4)).toEqual({ cur: 0, next: 1, t: 0.5 })
    expect(pourState(0.9, 4).t).toBe(1)
    expect(pourState(2.5, 4)).toMatchObject({ cur: 2, next: 3 })
    expect(pourState(3, 4)).toEqual({ cur: 3, next: 3, t: 0 })
    expect(pourState(9, 4)).toEqual({ cur: 3, next: 3, t: 0 })
  })

  it('switches the global theme once the new colour passes halfway', () => {
    expect(shownIndex(pourState(1.49, 4))).toBe(1)
    expect(shownIndex(pourState(1.5, 4))).toBe(2)
  })

  it('holds the shown theme within 3% of the boundary (hysteresis)', () => {
    expect(shownIndex({ cur: 1, next: 2, t: 0.52 }, 1)).toBe(1)
    expect(shownIndex({ cur: 1, next: 2, t: 0.53 }, 1)).toBe(2)
    expect(shownIndex({ cur: 1, next: 2, t: 0.48 }, 2)).toBe(2)
    expect(shownIndex({ cur: 1, next: 2, t: 0.47 }, 2)).toBe(1)
    expect(shownIndex({ cur: 3, next: 3, t: 0 }, 3)).toBe(3)
  })

  it('times a pick at 0.9s per step plus 0.35s per extra step, capped at 1.8s', () => {
    expect(pickDuration(1)).toBe(0.9)
    expect(pickDuration(2)).toBeCloseTo(1.25)
    expect(pickDuration(3)).toBeCloseTo(1.6)
    expect(pickDuration(5)).toBe(1.8)
  })

  it('snaps to the nearest of the four segments and scrolls to their exact offsets', () => {
    expect(snapTarget(1.1, 4, 1)).toBe(1)
    expect(snapTarget(1.9, 4, -1)).toBe(2)
    expect(snapTarget(1.3, 4, 1)).toBe(2)
    expect(snapTarget(1.7, 4, -1)).toBe(1)
    expect(snapTarget(2.95, 4, 1)).toBe(3)
    expect(snapTarget(1.4, 4, 0)).toBe(1)
    expect(segmentScroll(1000, 4000, 2, 4)).toBe(3000)
  })

  it('starts the wave below the viewport and ends it above', () => {
    expect(waveLevel(0, 900, 20)).toBeGreaterThan(900 + 20)
    expect(waveLevel(1, 900, 20)).toBeLessThan(-20)
    const d = wavePath(1440, 900, 450, 0, 0, 20, 8)
    expect(d.startsWith('M0 900 L0 ')).toBe(true)
    expect(d.endsWith('L1440 900 Z')).toBe(true)
    expect(d.split(' L').length).toBe(1 + 9 + 1)
  })

  it('mixes ink colours', () => {
    expect(mixHex('#000000', '#ffffff', 0)).toBe('rgb(0 0 0)')
    expect(mixHex('#000000', '#ffffff', 1)).toBe('rgb(255 255 255)')
    expect(mixHex('#5a0a10', '#fff4e0', 0.5)).toBe('rgb(173 127 120)')
  })

  it('draws a wobbly circle polygon around the tap point', () => {
    const c = wobblyCircle(100, 50, 0, 0)
    expect(c.startsWith('polygon(100.0px 50.0px')).toBe(true)
    expect(c.split(',').length).toBe(40)
    const pts = wobblyCircle(0, 0, 100, 1, 0.04).slice(8, -1).split(', ').map((p) => Math.hypot(...p.split(' ').map(parseFloat)))
    expect(Math.min(...pts)).toBeGreaterThan(93)
    expect(Math.max(...pts)).toBeLessThan(107)
  })

  it('never shows old and new text at once, and swaps ink only while text is hidden', () => {
    for (let t = 0; t <= 1.0001; t += 0.005) {
      for (let r = 0; r < TEXT_BLOCKS; r++) {
        const oldShown = 1 - textOut(t, r) > 0
        const newShown = textIn(t, r) > 0
        expect(oldShown && newShown).toBe(false)
        // Ngoài 0.35–0.65 chữ hiện đủ
        if (t <= 0.35) expect(textOut(t, r)).toBe(0)
        if (t >= 0.65) expect(textIn(t, r)).toBe(1)
      }
      if (Math.abs(t - 0.5) < 0.02) expect([0, 1, 2, 3, 4, 5].every((r) => textOut(t, r) === 1 && textIn(t, r) === 0)).toBe(true)
    }
    expect(inkIndex({ cur: 0, next: 1, t: 0.49 })).toBe(0)
    expect(inkIndex({ cur: 0, next: 1, t: 0.5 })).toBe(1)
    expect(textIn(1, TEXT_BLOCKS - 1)).toBe(1)
    expect(pourFill(0.5)).toBe(1)
  })

  it('flips the envelope edge-on at the texture swap and lands face-on', () => {
    expect(flipPose(0.2).angle).toBe(0)
    expect(flipPose(0.5).e).toBeCloseTo(0.5)
    expect(Math.abs(flipPose(0.4999).angle)).toBeCloseTo(Math.PI / 2, 2)
    expect(Math.abs(flipPose(0.5001).angle)).toBeCloseTo(Math.PI / 2, 2)
    expect(flipPose(0.8).angle).toBeCloseTo(0)
    expect(flipPose(0.5).tilt).toBeCloseTo((6 * Math.PI) / 180)
  })
})
