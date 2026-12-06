import { describe, it, expect } from 'vitest'
import { activeIndex, blendAt, scrollForIndex, sizesFor, srcSet, wrap } from './gallery.js'

describe('gallery helpers', () => {
  it('builds a srcset from widths', () => {
    expect(srcSet('01', 'avif', [640, 1280])).toBe('/gallery/01-640.avif 640w, /gallery/01-1280.avif 1280w')
  })

  it('sizes a photo by its desktop height and aspect, half the screen on mobile', () => {
    const sizes = sizesFor({ size: 'lg', crop: { aspect: '4/5' } })
    expect(sizes).toContain('(min-width: 1024px)')
    expect(sizes).toContain('calc(52vh * 0.8)')
    expect(sizes.endsWith('50vw')).toBe(true)
  })

  it('picks the photo whose centre is nearest the middle of the view', () => {
    expect(activeIndex(0, [100, 500, 900], 800, 400)).toBe(0)
    expect(activeIndex(0.375, [100, 500, 900], 800, 400)).toBe(1)
    expect(activeIndex(1, [100, 500, 900], 800, 400)).toBe(2)
  })

  it('finds the scroll position that centres a photo, clamped to the pinned range', () => {
    expect(scrollForIndex(1, [100, 500, 900], 800, 400, 1000, 1800)).toBe(1300)
    expect(scrollForIndex(0, [100, 500, 900], 800, 400, 1000, 1800)).toBe(1000)
    expect(scrollForIndex(2, [100, 500, 900], 800, 400, 1000, 1800)).toBe(1700)
  })

  it('wraps lightbox steps around both ends', () => {
    expect(wrap(-1, 12)).toBe(11)
    expect(wrap(12, 12)).toBe(0)
    expect(wrap(5, 12)).toBe(5)
  })
})

describe('blendAt', () => {
  it('weights the two items around the viewport centre by distance', () => {
    expect(blendAt([100, 300, 500], 350)).toEqual([1, 2, 0.25])
    expect(blendAt([100, 300, 500], 300)).toEqual([0, 1, 1])
  })
  it('clamps to the first/last item outside the strip', () => {
    expect(blendAt([100, 300], 20)).toEqual([0, 0, 0])
    expect(blendAt([100, 300], 900)).toEqual([1, 1, 0])
    expect(blendAt([100, 300, 300], 300)).toEqual([0, 1, 1])
    expect(blendAt([300, 300], 300)).toEqual([0, 0, 0])
  })
})
