import { describe, it, expect } from 'vitest'
import { SECTIONS, adjacentConflicts, resolveSections } from './sections.js'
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
      'mam-ngu-qua',
      'chon-mau',
      'nhan-li-xi',
      'gieo-que',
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
})
