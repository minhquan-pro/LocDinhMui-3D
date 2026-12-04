import { describe, it, expect } from 'vitest'
import { drawCard, drawPattern, drawSticker, STICKER_TEXT } from './patterns.js'
import { themes } from '../themes.js'

function recordingCtx() {
  const calls = []
  return {
    calls,
    ctx: new Proxy(
      {},
      {
        get: (target, key) => (key in target ? target[key] : (...args) => calls.push([key, ...args])),
        set: (target, key, value) => {
          target[key] = value
          return true
        },
      },
    ),
  }
}

describe('drawPattern', () => {
  it.each(themes.map((t) => [t.pattern, t]))('paints the %s design with its label', (_, theme) => {
    const { ctx, calls } = recordingCtx()
    drawPattern(ctx, theme, 256, 512)
    expect(calls[0]).toEqual(['save'])
    expect(calls).toContainEqual(['scale', 0.5, 0.5])
    expect(calls.some(([k, text]) => k === 'fillText' && text === 'LỘC ĐINH MÙI · 2027')).toBe(true)
    expect(calls.at(-1)).toEqual(['restore'])
  })

  it.each(themes.map((t) => [t.word, t]))('writes the calligraphy word %s on its design', (word, theme) => {
    const { ctx, calls } = recordingCtx()
    drawPattern(ctx, theme)
    expect(calls.some(([k, text]) => k === 'fillText' && text === word)).toBe(true)
  })

  it('writes every letter of the sticker text around the ring', () => {
    const { ctx, calls } = recordingCtx()
    drawSticker(ctx, 256)
    const letters = calls.filter(([k]) => k === 'fillText').map(([, t]) => t)
    expect(STICKER_TEXT).toBe('LỘC ĐINH MÙI · 2027 · AN KHANG · ')
    expect(letters.join('')).toBe(STICKER_TEXT.replaceAll(' ', '') + 'Lộc')
  })

  it('draws the greeting card text', () => {
    const { ctx, calls } = recordingCtx()
    drawCard(ctx, themes[0])
    const texts = calls.filter(([k]) => k === 'fillText').map(([, t]) => t)
    expect(texts).toEqual(['Chúc Mừng', 'Năm Mới', 'ĐINH MÙI 2027'])
  })

  it('adds paper grain only to the color map', () => {
    const fillRects = (mode) => {
      const { ctx, calls } = recordingCtx()
      drawPattern(ctx, themes[0], 512, 1024, mode)
      return calls.filter(([k]) => k === 'fillRect').length
    }
    expect(fillRects('color')).toBeGreaterThan(2000)
    expect(fillRects('metal')).toBeLessThan(10)
    expect(fillRects('rough')).toBeLessThan(10)
  })
})
