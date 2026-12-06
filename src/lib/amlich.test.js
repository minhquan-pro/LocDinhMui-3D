import { describe, it, expect } from 'vitest'
import { lunarInfo, canChiYear } from './amlich.js'

const lunar = (key) => {
  const { day, month, year, leap } = lunarInfo(key)
  return { day, month, year, leap }
}

describe('âm lịch Việt Nam (+7)', () => {
  it('khớp đối chiếu: mùng 1 Tết 06/02/2027 là ngày Bính Thìn, tháng Nhâm Dần, năm Đinh Mùi', () => {
    const m1 = lunarInfo('2027-02-06')
    expect(lunar('2027-02-06')).toEqual({ day: 1, month: 1, year: 2027, leap: false })
    expect(m1.canChi).toEqual({ day: 'Bính Thìn', month: 'Nhâm Dần', year: 'Đinh Mùi' })
    expect(m1.monthName).toBe('Tháng Giêng')
    expect(m1.dayName).toBe('Mùng 1')
    expect(m1.gioHoangDao).toEqual(['Dần', 'Thìn', 'Tỵ', 'Thân', 'Dậu', 'Hợi'])
  })

  it('đặt đúng ngày âm cho tám mốc Tết Đinh Mùi', () => {
    expect(lunar('2027-01-30')).toEqual({ day: 23, month: 12, year: 2026, leap: false })
    expect(lunar('2027-02-05')).toEqual({ day: 29, month: 12, year: 2026, leap: false })
    expect(lunar('2027-02-07')).toMatchObject({ day: 2, month: 1 })
    expect(lunar('2027-02-08')).toMatchObject({ day: 3, month: 1 })
    expect(lunar('2027-02-15')).toMatchObject({ day: 10, month: 1 })
    expect(lunar('2027-02-20')).toMatchObject({ day: 15, month: 1 })
    expect(lunarInfo('2027-01-30').canChi.year).toBe('Bính Ngọ')
  })

  it('khớp các Tết đã biết', () => {
    expect(lunar('2025-01-29')).toEqual({ day: 1, month: 1, year: 2025, leap: false })
    expect(lunar('2026-02-17')).toEqual({ day: 1, month: 1, year: 2026, leap: false })
    expect(canChiYear(2028)).toBe('Mậu Thân')
  })
})
