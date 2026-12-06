import { useStore } from '../store.js'
import { themes } from '../themes.js'

// Section nào đang giữ "cách đổi mẫu" riêng thì đăng ký vào đây:
// pick(i): #chon-mau cuộn tới đoạn của mẫu i; heroReveal(i, origin): hero toả màu từ chỗ bấm rồi đổi mẫu.
export const themeNav = { pick: null, heroReveal: null }

export function tapEnvelope(sectionId, origin) {
  const { themeIndex, setTheme } = useStore.getState()
  const next = (themeIndex + 1) % themes.length
  if (sectionId === 'chon-mau' && themeNav.pick) themeNav.pick(next)
  else if (sectionId === 'hero' && themeNav.heroReveal) themeNav.heroReveal(next, origin)
  else setTheme(next, origin)
}
