import { create } from 'zustand'
import { themes } from './themes.js'
import { drawQue } from './lib/que.js'

const CENTER = { x: 0.5, y: 0.5 }

export const useStore = create((set, get) => ({
  themeIndex: 0,
  prevThemeIndex: 0,
  transitioning: false,
  inkOrigin: CENTER,
  opened: false,
  splashOpened: false,
  opening: false,
  envelopeHover: false,
  queShake: 0,
  queId: null,

  setTheme(i, origin = CENTER) {
    const { transitioning, themeIndex } = get()
    if (transitioning || i === themeIndex) return
    set({ prevThemeIndex: themeIndex, themeIndex: i, inkOrigin: origin, transitioning: true })
  },
  nextTheme(origin = CENTER) {
    get().setTheme((get().themeIndex + 1) % themes.length, origin)
  },
  finishTransition() {
    set({ transitioning: false })
  },
  open() {
    const { opening, opened } = get()
    if (opening || opened) return
    set({ opening: true })
  },
  finishOpening() {
    set({ opening: false, opened: true })
  },
  close() {
    set({ opening: false, opened: false })
  },
  shakeQue() {
    const { queShake, queId } = get()
    set({ queShake: queShake + 1, queId: drawQue(Math.random, queId).id })
  },
}))
