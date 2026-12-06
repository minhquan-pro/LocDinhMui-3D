import { create } from 'zustand'
import { themes } from './themes.js'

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
  // Section đang chiếm vùng 60% màn hình: quyết định màu nền chung, menu, cánh hoa
  activeSection: 'hero',
  lichNight: false,
  // Lớp phủ mở bao #nhan-li-xi đang mở: bao 3D đứng yên (không lắc/nghiêng/trôi) để khớp với thiệp DOM
  calm: false,
  pageInk: '#5a0a10',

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
}))
