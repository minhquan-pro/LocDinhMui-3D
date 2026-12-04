import { describe, it, expect } from 'vitest'
import { LICH_TET } from './lichTet.js'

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
      for (const key of ['solar', 'lunar', 'title', 'custom']) {
        expect(m[key].length, `${m.id}.${key}`).toBeGreaterThan(0)
        expect(m[key], `${m.id}.${key}`).toBe(m[key].normalize('NFC'))
      }
      expect(m.custom.split(/\s+/).length, m.id).toBeLessThanOrEqual(25)
    }
  })
})
