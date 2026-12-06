import { describe, it, expect } from 'vitest'
import { tearOf, tearPose, todayLine, upcomingIndex, vnDateKey } from './lichTet.js'

const items = [
  { date: '2027-01-30', title: 'Ông Công ông Táo' },
  { date: '2027-02-05', title: 'Tất niên' },
  { date: '2027-02-05', title: 'Giao thừa' },
  { date: '2027-02-06', title: 'Mùng 1' },
  { date: '2027-02-20', title: 'Rằm tháng Giêng' },
]

describe('lich tet dates', () => {
  it('reads the calendar day in Vietnam time, not the machine time', () => {
    expect(vnDateKey(Date.UTC(2027, 1, 4, 16, 59))).toBe('2027-02-04')
    expect(vnDateKey(Date.UTC(2027, 1, 4, 17, 0))).toBe('2027-02-05')
  })

  it('finds the next milestone that has not passed yet', () => {
    expect(upcomingIndex(items, '2026-12-04')).toBe(0)
    expect(upcomingIndex(items, '2027-02-05')).toBe(1)
    expect(upcomingIndex(items, '2027-02-21')).toBe(-1)
  })

  it('writes the today line before, on, between and after the milestones', () => {
    expect(todayLine(items, '2026-12-05')).toBe('Còn 56 ngày nữa là tiễn ông Táo')
    expect(todayLine(items, '2027-02-05')).toBe('Hôm nay là Tất niên')
    expect(todayLine(items, '2027-02-10')).toBe('Còn 10 ngày nữa tới Rằm tháng Giêng')
    expect(todayLine(items, '2027-02-21')).toBe('Tết Đinh Mùi đã qua')
  })
})

describe('tear', () => {
  it('tears sheet i only between rest points i and i+1', () => {
    expect(tearOf(2, 2)).toBe(0)
    expect(tearOf(2.5, 2)).toBeCloseTo(0.5)
    expect(tearOf(3, 2)).toBe(1)
    expect(tearOf(2.5, 3)).toBe(0)
  })

  it('starts flat on the binding and ends gone below the frame', () => {
    expect(tearPose(0, 1)).toMatchObject({ rx: 0, x: 0, y: 0, opacity: 1, shade: 0 })
    const end = tearPose(1, -1)
    expect(end.opacity).toBe(0)
    expect(end.y).toBeGreaterThan(100)
    expect(end.x).toBeLessThan(0)
  })
})
