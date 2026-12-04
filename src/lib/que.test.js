import { describe, it, expect } from 'vitest'
import { drawQue } from './que.js'

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

describe('drawQue', () => {
  it('never repeats the fortune that was just drawn and reaches all 24', () => {
    const rng = seeded(7)
    const seen = new Set()
    let last = null
    for (let i = 0; i < 400; i++) {
      const q = drawQue(rng, last)
      expect(q.id).not.toBe(last)
      seen.add(q.id)
      last = q.id
    }
    expect(seen.size).toBe(24)
  })
})
