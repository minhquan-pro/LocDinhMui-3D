import { describe, it, expect } from 'vitest'
import { SECTIONS, adjacentConflicts, resolveSections, pageColors, NIGHT_BG } from './sections.js'
import { themes } from './themes.js'
import { contrastRatio } from './lib/contrast.js'
import { SECTION_IDS } from './three/poses.js'

describe('sections', () => {
  it('lists the sections in page order, matching the 3D poses', () => {
    expect(SECTIONS.map((s) => s.id)).toEqual([
      'hero',
      'nam-dinh-mui',
      'lich-tet',
      'phong-tuc',
      'khoanh-khac',
      'tet-xua-nay',
      'am-thuc',
      'chon-mau',
      'nhan-li-xi',
      'dem-nguoc',
    ])
    expect(SECTION_IDS).toEqual(SECTIONS.map((s) => s.id))
  })

  it.each(themes.map((t) => [t.name, t]))('has no neighbouring clash when %s is picked', (_, theme) => {
    expect(adjacentConflicts(resolveSections(theme))).toEqual([])
  })

  it('every static section passes WCAG AA for body text', () => {
    for (const s of resolveSections(themes[0])) {
      expect(contrastRatio(s.ink, s.bg), s.id).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('flags neighbours with the same background or layout', () => {
    const fake = [
      { id: 'a', bg: '#111111', layout: 'grid' },
      { id: 'b', bg: '#111111', layout: 'card' },
      { id: 'c', bg: '#222222', layout: 'card' },
    ]
    expect(adjacentConflicts(fake)).toEqual(['a/b bg', 'b/c layout'])
  })

  it('pageColors follows the section, the chosen theme and the Giao thừa night', () => {
    expect(pageColors(themes[0], 'lich-tet')).toEqual({ bg: '#f6e7c1', ink: '#1a1a1a', tone: 'light' })
    expect(pageColors(themes[0], 'lich-tet', true).bg).toBe(NIGHT_BG)
    expect(pageColors(themes[0], 'phong-tuc', true).bg).toBe('#c8102e')
    expect(pageColors(themes[1], 'hero')).toMatchObject({ bg: themes[1].heroBg, ink: themes[1].heroInk, tone: 'dark' })
    expect(pageColors(themes[2], 'chon-mau')).toMatchObject({ bg: themes[2].pickBg, tone: 'light' })
    expect(pageColors(themes[0], 'khoanh-khac').tone).toBe('light')
  })
})
