import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { CUSTOMS } from './customs.js'
import { GALLERY } from './gallery.js'
import { LICH_TET } from './lichTet.js'
import CUSTOM_IMAGES from './customs-images.json'
import MAM_IMAGES from './mam-images.json'

const IMAGES = { ...CUSTOM_IMAGES, ...MAM_IMAGES }

const others = [...GALLERY, ...LICH_TET.map((m) => m.photo)].map((p) => p.pexelsUrl)

describe('CUSTOMS', () => {
  it('keeps the five customs in marquee order', () => {
    expect(CUSTOMS.map((c) => c.id)).toEqual(['li-xi', 'chuc-tet', 'xong-dat', 'mam-ngu-qua', 'banh-chung'])
  })

  it.each(CUSTOMS.map((c) => [c.id, c]))('%s has text, alt, credit and all three image sizes', (id, c) => {
    for (const key of ['title', 'body', 'tip']) expect(c[key], key).toBe(c[key].normalize('NFC'))
    expect(c.photo.alt.length).toBeGreaterThan(0)
    expect(c.photo.author.length).toBeGreaterThan(0)
    if (c.photo.pexelsUrl) {
      expect(c.photo.authorUrl.startsWith('https://www.pexels.com/@')).toBe(true)
      expect(others).not.toContain(c.photo.pexelsUrl)
    } else {
      expect(c.photo.commonsUrl.startsWith('https://commons.wikimedia.org/wiki/File:')).toBe(true)
    }
    const key = c.photo.imageId ?? `phong-tuc-${id}`
    const img = IMAGES[key]
    expect(img.widths.length).toBe(3)
    expect(img.lqip.startsWith('data:image/webp;base64,')).toBe(true)
    for (const w of img.widths)
      for (const ext of ['avif', 'webp']) expect(existsSync(`public/gallery/${key}-${w}.${ext}`), `${w}.${ext}`).toBe(true)
  })
})
