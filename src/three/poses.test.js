import { describe, it, expect } from 'vitest'
import { SECTION_IDS, getPose, getTrayPose, stageCenter } from './poses.js'

const TAU = Math.PI * 2
const at = (id) => SECTION_IDS.indexOf(id)
const flagged = (key) => SECTION_IDS.filter((_, i) => getPose(i, false)[key])

describe('poses', () => {
  it('has one pose per section in page order', () => {
    expect(SECTION_IDS).toEqual(['hero', 'nam-dinh-mui', 'lich-tet', 'phong-tuc', 'khoanh-khac', 'chon-mau', 'nhan-li-xi', 'hoi-dap', 'dem-nguoc'])
    SECTION_IDS.forEach((_, i) => expect(getPose(i, false)).toBeTruthy())
  })

  it('starts at the hero tilt and tumbles one full turn into the year section', () => {
    expect(getPose(0, false).rotation).toEqual([0.12, -0.45, 0.06])
    const turn = getPose(1, false).rotation[0] - getPose(0, false).rotation[0]
    expect(Math.abs(turn - TAU)).toBeLessThan(0.5)
  })

  it('opens the flap only in the customs section', () => {
    expect(flagged('open')).toEqual(['phong-tuc'])
  })

  it('never unwinds rotation between neighbouring sections', () => {
    for (let i = 1; i < SECTION_IDS.length; i++) {
      for (let axis = 0; axis < 3; axis++) {
        expect(Math.abs(getPose(i, false).rotation[axis] - getPose(i - 1, false).rotation[axis])).toBeLessThan(TAU + 1)
      }
    }
  })

  it('raises the candy tray only in the countdown section', () => {
    expect(flagged('tray')).toEqual(['dem-nguoc'])
  })

  it('places the tray below the landed envelope and inside the view', () => {
    for (const mobile of [false, true]) {
      const tray = getTrayPose(mobile)
      const landed = getPose(SECTION_IDS.length - 1, mobile)
      expect(tray.position[1]).toBeLessThan(landed.position[1])
      expect(tray.position[1]).toBeGreaterThan(-1.6)
    }
    expect(getTrayPose(true).scale).toBeLessThan(getTrayPose(false).scale)
  })

  it('shows the spinning sticker in the hero, design picker and lucky money stage', () => {
    expect(flagged('sticker')).toEqual(['hero', 'chon-mau', 'nhan-li-xi'])
  })

  it('sits on the right of the hero and the year section, left in customs', () => {
    expect(getPose(0, false).position[0]).toBeGreaterThan(0.8)
    expect(getPose(1, false).position[0]).toBeGreaterThan(0.8)
    expect(getPose(at('phong-tuc'), false).position[0]).toBeLessThan(-0.8)
    expect(getPose(at('chon-mau'), false).position[0]).toBeGreaterThan(0.8)
  })

  it('stands big in the left column of the lucky money section and keeps the upper half free on mobile', () => {
    expect(getPose(at('nhan-li-xi'), false).position[0]).toBeLessThan(-0.8)
    expect(getPose(at('nhan-li-xi'), false).scale).toBeGreaterThan(1)
    for (const i of [0, 1, at('nhan-li-xi')]) expect(getPose(i, true).position[1]).toBeGreaterThan(0.6)
  })

  it('uses hand-placed mobile spots where the formula would cover text', () => {
    for (const i of SECTION_IDS.map((_, i) => i).filter((i) => getPose(i, false).mobile)) {
      const { mobile } = getPose(i, false)
      expect(getPose(i, true).position).toEqual(mobile.position)
      expect(getPose(i, true).scale).toBe(mobile.scale)
    }
  })

  it('parks the envelope in the empty left column of the FAQ on desktop', () => {
    expect(getPose(at('hoi-dap'), false).position[0]).toBeLessThan(-1.5)
  })

  it.each(['lich-tet', 'khoanh-khac'])('parks the envelope small in the top-right corner of %s and holds it', (id) => {
    const gallery = at(id)
    const { position, scale } = getPose(gallery, false)
    expect(position[0]).toBeGreaterThan(2.5)
    expect(position[1]).toBeGreaterThan(1.5)
    expect(scale).toBeLessThan(0.4)
    expect(getPose(gallery, true).scale).toBeLessThan(0.3)
    expect(getPose(gallery, true).position[0]).toBeGreaterThan(1.2)
    expect(getPose(gallery, false).hold).toBe(true)
  })

  it('narrows x and shrinks on mobile', () => {
    expect(getPose(1, true).position[0]).toBeCloseTo(getPose(1, false).position[0] * 0.3, 5)
    for (let i = 0; i < SECTION_IDS.length; i++) {
      if (getPose(i, false).mobile) continue
      expect(getPose(i, true).scale).toBeCloseTo(getPose(i, false).scale * 0.75, 5)
    }
  })

  it('shows the orbiting charms only in the pick section', () => {
    expect(flagged('orbit')).toEqual(['chon-mau'])
  })

  it('makes the pick envelope big: ~70% of the view on desktop, ~45% on mobile', () => {
    const pick = SECTION_IDS.indexOf('chon-mau')
    const share = (mobile) => {
      const { position, scale } = getPose(pick, mobile)
      return (2 * scale) / (2 * Math.tan((35 * Math.PI) / 360) * (6 - position[2]))
    }
    expect(share(false)).toBeCloseTo(0.7, 1)
    expect(share(true)).toBeCloseTo(0.45, 1)
  })

  it('maps the pick envelope to its screen spot for the DOM sunburst', () => {
    const pick = SECTION_IDS.indexOf('chon-mau')
    const desktop = stageCenter(pick, false)
    expect(desktop.left).toBeCloseTo(31.1, 0)
    expect(desktop.top).toBeCloseTo(50, 5)
    const mobile = stageCenter(pick, true)
    expect(mobile.left).toBe(0)
    expect(mobile.top).toBeCloseTo(38, 0)
  })
})
