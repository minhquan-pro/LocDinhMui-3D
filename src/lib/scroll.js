let lenis = null

export function setLenis(instance) {
  lenis = instance
}

export function scrollToY(top) {
  if (lenis) lenis.scrollTo(top, { duration: 1.2 })
  else window.scrollTo({ top, behavior: 'instant' })
}
