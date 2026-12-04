import { describe, it, expect } from 'vitest'
import { existsSync, statSync } from 'node:fs'
import { GALLERY, QUOTES, TRACK } from './gallery.js'
import IMAGES from './gallery-images.json'

const file = (id, w, ext) => new URL(`../../public/gallery/${id}-${w}.${ext}`, import.meta.url)

describe('gallery data', () => {
  it('has twelve photos with ids 01 to 12', () => {
    expect(GALLERY.map((p) => p.id)).toEqual(Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')))
  })

  it.each(GALLERY.map((p) => [p.id, p]))('photo %s has short caption, alt, upper-case title and Pexels credit', (_, p) => {
    expect(p.caption.trim().split(/\s+/).length).toBeLessThanOrEqual(15)
    expect(p.alt.length).toBeGreaterThan(0)
    expect(p.title).toBe(p.title.toUpperCase())
    expect(p.author.length).toBeGreaterThan(0)
    expect(p.authorUrl.startsWith('https://www.pexels.com/')).toBe(true)
    expect(p.pexelsUrl.startsWith('https://www.pexels.com/photo/')).toBe(true)
  })

  it.each(GALLERY.map((p) => [p.id]))('photo %s has sizes, lqip and every avif/webp file', (id) => {
    const img = IMAGES[id]
    expect(img.w).toBeGreaterThan(0)
    expect(img.h).toBeGreaterThan(0)
    expect(img.lqip.startsWith('data:image/webp;base64,')).toBe(true)
    expect(img.widths.length).toBeGreaterThan(0)
    for (const w of img.widths) {
      expect([640, 1280, 1920]).toContain(w)
      expect(existsSync(file(id, w, 'avif')), `${id}-${w}.avif`).toBe(true)
      expect(existsSync(file(id, w, 'webp')), `${id}-${w}.webp`).toBe(true)
    }
  })

  it('track lists every photo once plus two quotes and the banh chung slot', () => {
    expect(TRACK.filter((k) => /^\d\d$/.test(k))).toEqual(GALLERY.map((p) => p.id))
    expect(TRACK.filter((k) => k.startsWith('q'))).toEqual(QUOTES.map((_, i) => `q${i}`))
    expect(TRACK).toContain('banh')
    expect(TRACK.at(-1)).toBe('12')
  })

  it('first screen of 640px avif images stays under 1.5MB', () => {
    const first = TRACK.slice(0, TRACK.indexOf('03') + 1).filter((k) => /^\d\d$/.test(k))
    const bytes = first.reduce((sum, id) => sum + statSync(file(id, 640, 'avif')).size, 0)
    expect(bytes).toBeLessThanOrEqual(1.5 * 1024 * 1024)
  })
})
