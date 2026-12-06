import { describe, it, expect } from 'vitest'
import { KEY_STEP, degPerPx, dragBy, frontAhead, isClick, keyTurn, release, startDrag, stepSpin } from './spin.js'

const fresh = () => ({ y: 0, x: 0, vy: 0, mode: 'rest', target: 0, from: 0, t: 0, time: 1, burst: 0, dragging: false })
const run = (s, seconds) => {
  for (let i = 0; i < seconds * 60; i++) stepSpin(s, 1 / 60)
}
const TAU = Math.PI * 2

describe('spin', () => {
  it('tells a tap from a drag', () => {
    expect(isClick(3, 120)).toBe(true)
    expect(isClick(6, 120)).toBe(false)
    expect(isClick(2, 300)).toBe(false)
  })

  it('turns 1°/px with a mouse (360px = one full turn), 1.2°/px with touch, and flips vertically without limit', () => {
    const s = fresh()
    startDrag(s)
    dragBy(s, 10, 0, degPerPx('mouse'), 16)
    expect(s.y).toBeCloseTo((10 * Math.PI) / 180)
    dragBy(s, 350, 0, degPerPx('mouse'), 16)
    expect(s.y).toBeCloseTo(TAU)
    dragBy(s, 0, 300, degPerPx('touch'), 16)
    expect(s.x).toBeCloseTo(TAU)
    expect(stepSpin(s, 1 / 60)).toBeUndefined()
    expect(s.x).toBeCloseTo(TAU) // đứng yên khi còn đang giữ
  })

  it('coasts after a slow release and holds whatever angle it stops at', () => {
    const s = fresh()
    startDrag(s)
    s.y = 2.6
    s.x = 0.3
    s.vy = 4
    release(s, false)
    expect(s.mode).toBe('coast')
    run(s, 4)
    expect(s.mode).toBe('rest')
    expect(s.y + TAU).toBeGreaterThan(2.6 + 0.5) // trôi tiếp theo quán tính (đã bỏ vòng thừa)
    expect(Math.abs(Math.cos(s.y))).toBeLessThan(0.999) // không bật về mặt nào
    expect(s.x).toBe(0.3)
  })

  it('flings several turns and always stops on the front face, firing one burst', () => {
    const s = fresh()
    startDrag(s)
    s.y = 1
    s.vy = -80
    release(s, false)
    expect(s.mode).toBe('fling')
    expect(s.burst).toBe(1)
    expect(s.target).toBe(frontAhead(1, -1, 4))
    expect(s.target).toBeLessThanOrEqual(1 - 4 * TAU)
    run(s, 3)
    expect(s.mode).toBe('rest')
    expect(Math.cos(s.y)).toBeCloseTo(1, 6)
  })

  it('holds a vertical tilt, dropping only whole turns', () => {
    const s = fresh()
    startDrag(s)
    s.x = TAU + 0.5
    release(s, false)
    run(s, 3)
    expect(s.x).toBeCloseTo(0.5)
  })

  it('reduced motion stops where it is released, no fling', () => {
    const s = fresh()
    startDrag(s)
    s.y = 2.9
    s.x = 0.4
    s.vy = 60
    release(s, true)
    expect(s).toMatchObject({ mode: 'rest', burst: 0, y: 2.9, x: 0.4 })
  })

  it('arrow keys turn 30° per press and hold there', () => {
    const s = fresh()
    keyTurn(s, 1, false)
    keyTurn(s, 1, false)
    run(s, 2)
    expect(s.y).toBeCloseTo(2 * KEY_STEP, 3)
    keyTurn(s, -1, true)
    expect(s.y).toBeCloseTo(KEY_STEP)
  })
})
