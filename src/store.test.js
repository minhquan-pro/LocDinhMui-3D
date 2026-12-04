import { describe, it, expect, beforeEach } from 'vitest'
import { useStore } from './store.js'

const s = () => useStore.getState()

beforeEach(() => {
  useStore.setState({ themeIndex: 0, prevThemeIndex: 0, transitioning: false, opened: false, opening: false })
})

describe('theme switching', () => {
  it('wraps from the last design back to the first', () => {
    useStore.setState({ themeIndex: 3 })
    s().nextTheme()
    expect(s().themeIndex).toBe(0)
    expect(s().prevThemeIndex).toBe(3)
  })

  it('ignores clicks while a transition is running', () => {
    s().nextTheme()
    s().nextTheme()
    expect(s().themeIndex).toBe(1)
    s().finishTransition()
    s().nextTheme()
    expect(s().themeIndex).toBe(2)
  })

  it('jumps straight to a design and records the ink origin', () => {
    s().setTheme(2, { x: 0.2, y: 0.8 })
    expect(s().themeIndex).toBe(2)
    expect(s().inkOrigin).toEqual({ x: 0.2, y: 0.8 })
    expect(s().transitioning).toBe(true)
  })

  it('does not start a transition when picking the current design', () => {
    s().setTheme(0)
    expect(s().transitioning).toBe(false)
  })
})

describe('opening', () => {
  it('ignores open while already opening or opened', () => {
    s().open()
    expect(s().opening).toBe(true)
    s().finishOpening()
    s().open()
    expect(s()).toMatchObject({ opening: false, opened: true })
    s().close()
    expect(s()).toMatchObject({ opening: false, opened: false })
  })
})

describe('gieo que', () => {
  it('counts each toss and never repeats the fortune just drawn', () => {
    useStore.setState({ queShake: 0, queId: null })
    s().shakeQue()
    expect(s().queShake).toBe(1)
    let last = s().queId
    expect(last).toBeGreaterThanOrEqual(1)
    for (let i = 0; i < 50; i++) {
      s().shakeQue()
      expect(s().queId).not.toBe(last)
      last = s().queId
    }
    expect(s().queShake).toBe(51)
  })
})
