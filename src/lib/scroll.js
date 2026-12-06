let lenis = null

export function setLenis(instance) {
  lenis = instance
}

export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

// Mọi cuộn bằng code đi qua đây (Lenis), opts: easing, lock, onComplete…
export function scrollToY(top, duration = 1.2, opts) {
  if (lenis) lenis.scrollTo(top, { duration, ...opts })
  else {
    window.scrollTo({ top, behavior: 'instant' })
    opts?.onComplete?.()
  }
}

// Đang nhảy theo link #anchor: các section cuộn-đổi-mẫu (#chon-mau) không được đổi mẫu khi bị lướt qua
export const jump = { active: false }
let jumpTimer

export function noteScroll() {
  if (!jump.active) return
  clearTimeout(jumpTimer)
  jumpTimer = setTimeout(() => (jump.active = false), 200)
}

export function onAnchorClick(e) {
  if (!e.target.closest?.('a[href^="#"]')) return
  jump.active = true
  noteScroll()
}

// Cuộn nhẹ (chỉ khi cần) để el nằm trọn trong khung nhìn; el cao hơn màn hình thì canh mép trên.
export function keepInView(el, margin = 24) {
  const r = el?.getBoundingClientRect()
  if (!r) return
  const vh = window.innerHeight
  if (r.top >= margin && r.bottom <= vh - margin) return
  const delta = r.top < margin || r.height + 2 * margin > vh ? r.top - margin : r.bottom - (vh - margin)
  scrollToY(window.scrollY + delta)
}

// Khoá cuộn nền khi mở lớp phủ (Lenis + cuộn gốc của trình duyệt)
export function lockScroll(on) {
  if (on) lenis?.stop()
  else lenis?.start()
  document.documentElement.style.overflow = on ? 'hidden' : ''
}
