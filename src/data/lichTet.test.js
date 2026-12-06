import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { LICH_TET } from './lichTet.js'
import { GALLERY } from './gallery.js'
import IMAGES from './lich-images.json'

const pexelsId = (url) => url.match(/-(\d+)\/$/)[1]

describe('LICH_TET', () => {
  it('lists the eight milestones in date order', () => {
    expect(LICH_TET.map((m) => m.date)).toEqual([
      '2027-01-30',
      '2027-02-05',
      '2027-02-05',
      '2027-02-06',
      '2027-02-07',
      '2027-02-08',
      '2027-02-15',
      '2027-02-20',
    ])
    expect(new Set(LICH_TET.map((m) => m.id)).size).toBe(8)
  })

  it('keeps every text short and in composed Vietnamese', () => {
    for (const m of LICH_TET) {
      for (const key of ['title', 'band', 'custom', 'quote']) {
        expect(m[key].length, `${m.id}.${key}`).toBeGreaterThan(0)
        expect(m[key], `${m.id}.${key}`).toBe(m[key].normalize('NFC'))
      }
      expect(m.custom.split(/\s+/).length, m.id).toBeLessThanOrEqual(25)
      expect(m.custom.split('. ').length, `${m.id} có 2 câu phong tục`).toBe(2)
      expect(m.band, m.id).toBe(m.band.toUpperCase())
    }
  })

  it.each(LICH_TET.map((m) => [m.id, m]))('%s has a 4:5 Pexels photo with alt, credit and every image file', (id, m) => {
    const { photo } = m
    expect(photo.alt.length).toBeGreaterThan(0)
    expect(photo.author.length).toBeGreaterThan(0)
    expect(photo.authorUrl.startsWith('https://www.pexels.com/@')).toBe(true)
    expect(photo.src).toBe(`${pexelsId(photo.pexelsUrl)}.jpg`)
    expect(photo.crop.aspect).toBe('4/5')
    const img = IMAGES[`lich-${id}`]
    expect(img.w * 5).toBe(img.h * 4)
    expect(img.lqip.startsWith('data:image/webp;base64,')).toBe(true)
    for (const w of img.widths) {
      for (const ext of ['avif', 'webp']) {
        expect(existsSync(new URL(`../../public/gallery/lich-${id}-${w}.${ext}`, import.meta.url)), `${id}-${w}.${ext}`).toBe(true)
      }
    }
  })

  it('uses eight distinct photos, none from the gallery', () => {
    const ids = LICH_TET.map((m) => pexelsId(m.photo.pexelsUrl))
    expect(new Set(ids).size).toBe(8)
    const gallery = new Set(GALLERY.map((p) => pexelsId(p.pexelsUrl)))
    expect(ids.filter((i) => gallery.has(i))).toEqual([])
  })
})
