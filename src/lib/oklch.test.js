import { describe, it, expect } from 'vitest'
import { hexToOklch, mixOklch, mixScheme, oklchToHex } from './oklch.js'
import { contrastRatio } from './contrast.js'
import COLORS from '../data/lich-colors.json'
import KK from '../data/gallery-colors.json'
import { GALLERY, TRACK } from '../data/gallery.js'
import { LICH_TET } from '../data/lichTet.js'

describe('oklch', () => {
  it('round-trips sRGB hex', () => {
    for (const hex of ['#f6e7c1', '#c8102e', '#0f1b3d', '#2b1d14']) expect(oklchToHex(hexToOklch(hex))).toBe(hex)
  })

  it('mixes hue along the short arc', () => {
    expect(mixOklch([0.5, 0.1, 350], [0.5, 0.1, 10], 0.5)[2]).toBeCloseTo(0)
  })
})

describe('lich-colors.json', () => {
  it('has a scheme for "hôm nay" and every sheet, readable and with a visible accent', () => {
    for (const id of ['hom-nay', ...LICH_TET.map((m) => m.id)]) {
      const c = COLORS[id]
      const bg = oklchToHex(c.bg)
      expect(contrastRatio(c.ink, bg), id).toBeGreaterThanOrEqual(4.5)
      expect(contrastRatio(oklchToHex(c.accent), bg), id).toBeGreaterThanOrEqual(3)
      expect(c.bgDeep[0]).toBeCloseTo(c.bg[0] - 0.08, 3)
    }
    expect(COLORS['giao-thua'].bg[0]).toBeLessThan(0.3)
  })
})

describe('gallery-colors.json', () => {
  it('has a readable scheme for every strip item and the static average', () => {
    const ids = [...TRACK.filter((k) => k !== 'banh'), 'avg']
    expect(ids).toEqual(expect.arrayContaining(GALLERY.map((p) => p.id)))
    for (const id of ids) {
      const c = KK[id]
      const bg = oklchToHex(c.bg)
      expect(contrastRatio(c.ink, bg), id).toBeGreaterThanOrEqual(4.5)
      // nhãn số là chữ nhỏ: accent cũng phải đạt AA
      expect(contrastRatio(oklchToHex(c.accent), bg), id).toBeGreaterThanOrEqual(4.5)
    }
    expect(KK['12'].bg[0]).toBeLessThan(0.3)
    expect(KK['08'].bg[0]).toBeCloseTo(0.85, 1)
  })

  it('keeps body text AA while blending between neighbouring light items', () => {
    const keys = TRACK.filter((k) => k !== 'banh' && KK[k].ink === '#2B1D14')
    for (let i = 1; i < keys.length; i++)
      for (const t of [0.25, 0.5, 0.75]) {
        const m = mixScheme(KK[keys[i - 1]], KK[keys[i]], t)
        expect(contrastRatio(m.ink, oklchToHex(m.bg)), `${keys[i - 1]}→${keys[i]}@${t}`).toBeGreaterThanOrEqual(4.5)
      }
  })
})
