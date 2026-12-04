import { describe, it, expect } from 'vitest'
import { todayPosition, upcomingIndex, vnDateKey } from './lichTet.js'

const items = [
  { date: '2027-01-30' },
  { date: '2027-02-05' },
  { date: '2027-02-05' },
  { date: '2027-02-06' },
  { date: '2027-02-20' },
]

describe('lich tet dates', () => {
  it('reads the calendar day in Vietnam time, not the machine time', () => {
    expect(vnDateKey(Date.UTC(2027, 1, 4, 16, 59))).toBe('2027-02-04')
    expect(vnDateKey(Date.UTC(2027, 1, 4, 17, 0))).toBe('2027-02-05')
  })

  it('finds the next milestone that has not passed yet', () => {
    expect(upcomingIndex(items, '2026-12-04')).toBe(0)
    expect(upcomingIndex(items, '2027-01-30')).toBe(0)
    expect(upcomingIndex(items, '2027-02-05')).toBe(1)
    expect(upcomingIndex(items, '2027-02-06')).toBe(3)
    expect(upcomingIndex(items, '2027-02-21')).toBe(-1)
  })

  it('places the today dot before, on, between or after the milestones', () => {
    expect(todayPosition(items, '2026-12-04')).toBe(-0.5)
    expect(todayPosition(items, '2027-02-05')).toBe(1)
    expect(todayPosition(items, '2027-02-02')).toBeCloseTo(0.5, 5)
    expect(todayPosition(items, '2027-02-13')).toBeCloseTo(3.5, 5)
    expect(todayPosition(items, '2027-02-21')).toBe(4.5)
  })
})
