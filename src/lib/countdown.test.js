import { describe, it, expect } from 'vitest'
import { TET_MS, getCountdown } from './countdown.js'

const zero = { days: 0, hours: 0, minutes: 0, seconds: 0, done: true }

describe('getCountdown', () => {
  it('targets midnight 6/2/2027 in Vietnam time', () => {
    expect(TET_MS).toBe(Date.UTC(2027, 1, 5, 17, 0, 0))
  })

  it('shows one second left just before giao thừa', () => {
    expect(getCountdown(Date.parse('2027-02-05T23:59:59+07:00'))).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 1,
      done: false,
    })
  })

  it('counts whole days from the launch post date', () => {
    expect(getCountdown(Date.parse('2027-01-15T00:00:00+07:00'))).toMatchObject({ days: 22, hours: 0, done: false })
  })

  it('splits hours, minutes and seconds', () => {
    expect(getCountdown(TET_MS - ((3 * 24 + 5) * 3600 + 7 * 60 + 9) * 1000 - 400)).toEqual({
      days: 3,
      hours: 5,
      minutes: 7,
      seconds: 9,
      done: false,
    })
  })

  it('stops at zero once the new year arrives', () => {
    expect(getCountdown(TET_MS)).toEqual(zero)
    expect(getCountdown(TET_MS + 5000)).toEqual(zero)
  })
})
