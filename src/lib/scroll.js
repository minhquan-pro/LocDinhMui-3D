let lenis = null

export function setLenis(instance) {
  lenis = instance
}

export function scrollToY(top) {
  if (lenis) lenis.scrollTo(top, { duration: 1.2 })
  else window.scrollTo({ top, behavior: 'instant' })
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
