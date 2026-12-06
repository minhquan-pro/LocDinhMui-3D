import { describe, it, expect } from 'vitest'
import { SLOTS, FLOWERS, BRANCHES, TREE_W, TREE_H, slotThemes, dropKeyframes } from './hailoc.js'

describe('cây mai lì xì', () => {
  it('treo 12–14 bao, 8–10 bao trên mobile, trong khung cây', () => {
    expect(SLOTS.length).toBeGreaterThanOrEqual(12)
    expect(SLOTS.length).toBeLessThanOrEqual(14)
    const phone = SLOTS.filter((s) => s.phone).length
    expect(phone).toBeGreaterThanOrEqual(8)
    expect(phone).toBeLessThanOrEqual(10)
    for (const s of SLOTS) {
      expect(s.x).toBeGreaterThan(0)
      expect(s.x).toBeLessThan(TREE_W)
      expect(s.y + s.str + 90).toBeLessThan(TREE_H)
    }
  })

  it('rải hoa trên mọi cành', () => {
    expect(FLOWERS).toHaveLength(BRANCHES.length)
    for (const list of FLOWERS) for (const f of list) expect(Number.isFinite(f.x) && Number.isFinite(f.y)).toBe(true)
  })
})

describe('slotThemes', () => {
  it('mẫu đang chọn xuất hiện nhiều nhất và đủ cả 4 mẫu', () => {
    for (let sel = 0; sel < 4; sel++) {
      const list = slotThemes(14, sel)
      const count = (i) => list.filter((t) => t === i).length
      expect(new Set(list).size).toBe(4)
      for (let i = 0; i < 4; i++) if (i !== sel) expect(count(sel)).toBeGreaterThan(count(i))
    }
  })
})

describe('dropKeyframes', () => {
  it('bắt đầu tại chỗ, kết thúc đúng đích, offset tăng dần', () => {
    const f = dropKeyframes(120, 300)
    expect(f[0].transform).toContain('translate(0px, 0px)')
    expect(f.at(-1).transform).toContain('translate(120px, 300px)')
    expect(f.at(-1).offset).toBe(1)
    for (let i = 1; i < f.length; i++) expect(f[i].offset).toBeGreaterThan(f[i - 1].offset)
  })
})
