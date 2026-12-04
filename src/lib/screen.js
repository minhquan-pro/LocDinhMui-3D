export function centerOf(el) {
  const r = el.getBoundingClientRect()
  return { x: (r.left + r.width / 2) / window.innerWidth, y: 1 - (r.top + r.height / 2) / window.innerHeight }
}
