import { describe, it, expect } from 'vitest'
import { themes, wishes, pickWish, WISH_GROUPS } from './themes.js'
import { contrastRatio } from './lib/contrast.js'

describe('themes', () => {
  it('has the four designs in order with their calligraphy word', () => {
    expect(themes.map((t) => t.id)).toEqual(['do-phuc', 'vang-mai', 'hong-dao', 'de-dinh-mui'])
    expect(themes.map((t) => t.word)).toEqual(['Phúc', 'Lộc', 'An', 'Vui'])
    expect(themes.map((t) => t.upper)).toEqual(['ĐỎ PHÚC', 'VÀNG MAI', 'HỒNG ĐÀO', 'DÊ ĐINH MÙI'])
  })

  it.each(themes.map((t) => [t.name, t]))('%s pick section text passes WCAG AA', (_, t) => {
    expect(contrastRatio(t.pickInk, t.pickBg)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(themes.map((t) => [t.name, t]))('%s has scores 1-5, suits and a wish group', (_, t) => {
    for (const v of Object.values(t.scores)) expect(v).toBeGreaterThanOrEqual(1)
    for (const v of Object.values(t.scores)) expect(v).toBeLessThanOrEqual(5)
    expect(Object.keys(t.scores)).toEqual(['luck', 'tradition', 'cute'])
    expect(t.suits.length).toBeGreaterThan(0)
    expect(WISH_GROUPS).toContain(t.wishGroup)
  })

  it.each(themes.map((t) => [t.name, t]))('%s hero text passes WCAG AA', (_, t) => {
    expect(contrastRatio(t.heroInk, t.heroBg)).toBeGreaterThanOrEqual(4.5)
  })

  it.each(themes.map((t) => [t.name, t]))('%s share image text passes WCAG AA', (_, t) => {
    expect(contrastRatio(t.shareInk, t.shareBg)).toBeGreaterThanOrEqual(4.5)
  })

  it('has the picker swatch colors', () => {
    expect(themes.map((t) => t.swatch)).toEqual(['#C8102E', '#E8B64C', '#E05A7A', '#3E9E92'])
  })

  it('has a watermark word and a printed blessing for each design', () => {
    expect(themes.map((t) => t.mark)).toEqual(['PHÚC', 'MAI', 'ĐÀO', 'DÊ'])
    for (const t of themes) expect(t.blessing.length).toBeGreaterThan(10)
  })

  it.each(themes.map((t) => [t.name, t]))('%s pick background never matches its envelope', (_, t) => {
    expect(contrastRatio(t.envelope, t.pickBg)).toBeGreaterThanOrEqual(1.5)
  })

  it('maps each design to a different wish group', () => {
    expect(new Set(themes.map((t) => t.wishGroup)).size).toBe(4)
  })
})

describe('contrastRatio', () => {
  it('black on white is 21', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1)
  })
})

describe('wishes', () => {
  it('has exactly 25 unique wishes, 5 per group', () => {
    expect(wishes).toHaveLength(25)
    expect(new Set(wishes.map((w) => w.text)).size).toBe(25)
    for (const g of WISH_GROUPS) expect(wishes.filter((w) => w.group === g)).toHaveLength(5)
    for (const w of wishes) {
      expect(w.text.trim()).not.toBe('')
      expect(w.value.trim()).not.toBe('')
      expect(w.text.length).toBeLessThanOrEqual(90)
    }
  })

  it('never names a blossom, so any wish fits any envelope design', () => {
    for (const w of wishes) expect(`${w.text} ${w.value}`).not.toMatch(/(?<!\p{L})(đào|mai)(?!\p{L})/iu)
  })

  it('picks from the requested group only', () => {
    const inGroup = wishes.filter((w) => w.group === 'tinh-yeu')
    expect(pickWish('tinh-yeu', () => 0)).toBe(inGroup[0])
    expect(pickWish('tinh-yeu', () => 0.9999)).toBe(inGroup.at(-1))
  })

  it('never repeats the wish that is currently shown', () => {
    const inGroup = wishes.filter((w) => w.group === 'hoc-hanh')
    for (const r of [0, 0.3, 0.6, 0.9999]) {
      const w = pickWish('hoc-hanh', () => r, inGroup[0].text)
      expect(w.group).toBe('hoc-hanh')
      expect(w.text).not.toBe(inGroup[0].text)
    }
  })
})
