import { describe, it, expect } from 'vitest'
import { QUE, TIERS } from './que.js'

const words = (text) => text.replace(/[,.!?…:;"]/g, ' ').trim().split(/\s+/)
const BAD = ['hung', 'xấu', 'họa', 'tai', 'ương', 'xui', 'rủi']

describe('QUE', () => {
  it('has 24 fortunes numbered 1 to 24', () => {
    expect(QUE.map((q) => q.id)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1))
  })

  it('only uses the five good tiers, each at least four times', () => {
    expect(TIERS).toEqual(['Đại Cát', 'Thượng Cát', 'Trung Cát', 'Tiểu Cát', 'Bình An'])
    for (const tier of TIERS) expect(QUE.filter((q) => q.tier === tier).length, tier).toBeGreaterThanOrEqual(4)
    for (const q of QUE) expect(TIERS).toContain(q.tier)
  })

  it('writes every verse as a luc bat couplet of 6 then 8 syllables', () => {
    for (const q of QUE) {
      expect(words(q.verse[0]), `${q.id} line 1`).toHaveLength(6)
      expect(words(q.verse[1]), `${q.id} line 2`).toHaveLength(8)
    }
  })

  it('keeps advice short, the lucky item filled, names unique and text composed', () => {
    expect(new Set(QUE.map((q) => q.name)).size).toBe(24)
    expect(new Set(QUE.map((q) => q.lucky)).size).toBe(24)
    for (const q of QUE) {
      const texts = [q.name, q.lucky, ...q.verse, q.advice.congViec, q.advice.tinhDuyen, q.advice.sucKhoe]
      for (const t of texts) {
        expect(t.length, `${q.id}`).toBeGreaterThan(0)
        expect(t, `${q.id}`).toBe(t.normalize('NFC'))
        for (const w of words(t.toLowerCase())) expect(BAD, `${q.id}: ${t}`).not.toContain(w)
      }
      for (const key of ['congViec', 'tinhDuyen', 'sucKhoe']) expect(words(q.advice[key]).length, `${q.id}.${key}`).toBeLessThanOrEqual(14)
    }
  })
})
