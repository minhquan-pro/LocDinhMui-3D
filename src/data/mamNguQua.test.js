import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { MAM, FRUITS, HOTSPOTS, MAM_PHOTO, COUPLETS } from './mamNguQua.js'
import IMAGES from './mam-images.json'
import { FRUIT_ICONS } from '../components/mam/fruitIcons.js'

describe('MAM', () => {
  it('has five distinct fruits for each region', () => {
    expect(MAM.bac).toEqual(['chuoi', 'buoi', 'quat', 'hong', 'phat-thu'])
    expect(MAM.nam).toEqual(['mang-cau', 'sung', 'dua', 'du-du', 'xoai'])
  })

  it('gives every fruit a name, a short meaning and an icon', () => {
    for (const id of [...MAM.bac, ...MAM.nam]) {
      const f = FRUITS[id]
      for (const key of ['name', 'meaning']) {
        expect(f[key].length, `${id}.${key}`).toBeGreaterThan(0)
        expect(f[key], `${id}.${key}`).toBe(f[key].normalize('NFC'))
      }
      expect(f.meaning.split(/\s+/).length, id).toBeLessThanOrEqual(10)
      expect(FRUIT_ICONS[id], id).toMatch(/^<svg /)
    }
  })
})

describe('HOTSPOTS', () => {
  it('pins 5 to 6 fruits inside the photo, with cards that do not overlap on each side', () => {
    expect(HOTSPOTS.length).toBeGreaterThanOrEqual(5)
    expect(HOTSPOTS.length).toBeLessThanOrEqual(6)
    for (const h of HOTSPOTS) {
      for (const key of ['x', 'y', 'cardY']) expect(h[key], `${h.id}.${key}`).toBeGreaterThan(0)
      for (const key of ['x', 'y', 'cardY']) expect(h[key], `${h.id}.${key}`).toBeLessThan(100)
      expect(['left', 'right']).toContain(h.side)
      for (const key of ['name', 'meaning']) expect(h[key], `${h.id}.${key}`).toBe(h[key].normalize('NFC'))
    }
    for (const side of ['left', 'right']) {
      const ys = HOTSPOTS.filter((h) => h.side === side).map((h) => h.cardY).sort((a, b) => a - b)
      ys.slice(1).forEach((y, i) => expect(y - ys[i], side).toBeGreaterThanOrEqual(20))
    }
  })
})

describe('MAM_PHOTO', () => {
  it('credits the CC0 photo and ships every avif/webp size with an LQIP', () => {
    expect(MAM_PHOTO.alt).toBe(MAM_PHOTO.alt.normalize('NFC'))
    expect(MAM_PHOTO.fileUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    const img = IMAGES['mam-ngu-qua']
    expect(img.widths).toEqual([800, 1600, 2400])
    expect(img.lqip).toMatch(/^data:image\/webp;base64,/)
    for (const w of img.widths) {
      for (const ext of ['avif', 'webp']) {
        expect(existsSync(new URL(`../../public/gallery/mam-ngu-qua-${w}.${ext}`, import.meta.url)), `${w}.${ext}`).toBe(true)
      }
    }
    expect(COUPLETS.map((c) => c.split(' ').length)).toEqual([7, 7])
  })
})
