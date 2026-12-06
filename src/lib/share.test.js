import { describe, it, expect } from 'vitest'
import { cleanName, wrapLines, slugify, fitName } from './share.js'

const ctx = { measureText: (s) => ({ width: s.length * 10 }) }

describe('cleanName', () => {
  it('rejects blank input', () => {
    expect(cleanName('   ')).toBe('')
    expect(cleanName('')).toBe('')
  })

  it('trims and collapses spaces', () => {
    expect(cleanName('  Nguyễn   Văn  A ')).toBe('Nguyễn Văn A')
  })

  it('caps at 24 characters', () => {
    expect(cleanName('a'.repeat(50)).length).toBe(24)
  })

  it('normalizes to NFC so decomposed Vietnamese marks render as one glyph', () => {
    expect(cleanName('Hoà')).toBe('Hoà')
    expect(cleanName('Hoà').length).toBe(3)
  })

  it('does not split an emoji when cutting', () => {
    const name = 'a'.repeat(23) + '👨‍👩‍👧'
    expect(cleanName(name)).toBe(name)
  })
})

describe('wrapLines', () => {
  it('breaks on spaces', () => {
    expect(wrapLines(ctx, 'một hai ba', 70)).toEqual(['một hai', 'ba'])
  })

  it('splits a word that is too long and ellipsizes overflow', () => {
    const lines = wrapLines(ctx, 'x'.repeat(100), 100, 2)
    expect(lines).toHaveLength(2)
    expect(lines.at(-1).endsWith('…')).toBe(true)
    for (const line of lines) expect(ctx.measureText(line).width).toBeLessThanOrEqual(100)
  })

  it('keeps short text on one line', () => {
    expect(wrapLines(ctx, 'Lan', 100)).toEqual(['Lan'])
  })
})

describe('slugify', () => {
  it('strips Vietnamese marks for the file name', () => {
    expect(slugify('Nguyễn Thị Đào')).toBe('nguyen-thi-dao')
  })

  it('falls back when nothing is left', () => {
    expect(slugify('👨‍👩‍👧')).toBe('ban')
  })
})

describe('fitName', () => {
  // width tỉ lệ cỡ chữ: mỗi ký tự rộng 0.5em
  const sized = {
    font: '',
    measureText(s) {
      return { width: s.length * 0.5 * parseInt(this.font.match(/(\d+)px/)[1]) }
    },
  }

  it('keeps short names at 140px on one line', () => {
    expect(fitName(sized, 'Người yêu', 880)).toEqual({ size: 140, lines: ['Người yêu'] })
  })

  it('shrinks then wraps long names to 2 lines at 96px', () => {
    const fit = fitName(sized, 'Bà Ngoại Nguyễn Thị Hồng', 880)
    expect(fit.size).toBe(96)
    expect(fit.lines).toHaveLength(2)
    expect(fit.lines.join(' ')).toBe('Bà Ngoại Nguyễn Thị Hồng')
  })
})
