import { describe, expect, it } from 'vitest'
import { posFromKey, posFromPointer } from './compare.js'

describe('compare slider', () => {
  it('maps the pointer to a clamped percentage', () => {
    const rect = { left: 100, width: 400 }
    expect(posFromPointer(300, rect)).toBe(50)
    expect(posFromPointer(0, rect)).toBe(0)
    expect(posFromPointer(900, rect)).toBe(100)
  })

  it('steps 5% with arrows, jumps with Home/End and ignores other keys', () => {
    expect(posFromKey(50, 'ArrowLeft')).toBe(45)
    expect(posFromKey(50, 'ArrowRight')).toBe(55)
    expect(posFromKey(98, 'ArrowRight')).toBe(100)
    expect(posFromKey(2, 'ArrowLeft')).toBe(0)
    expect(posFromKey(40, 'End')).toBe(100)
    expect(posFromKey(40, 'Tab')).toBeNull()
  })
})
