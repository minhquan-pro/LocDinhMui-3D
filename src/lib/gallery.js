export const HEIGHT_VH = { sm: 30, md: 40, lg: 52, xl: 58 }

export function ratio(aspect) {
  const [a, b] = aspect.split('/').map(Number)
  return a / b
}

export function srcSet(id, ext, widths) {
  return widths.map((w) => `/gallery/${id}-${w}.${ext} ${w}w`).join(', ')
}

export function sizesFor({ size, crop }) {
  return `(min-width: 1024px) calc(${HEIGHT_VH[size]}vh * ${+ratio(crop.aspect).toFixed(3)}), 50vw`
}

export function activeIndex(progress, centers, travel, viewport) {
  const mid = progress * travel + viewport / 2
  let best = 0
  centers.forEach((c, i) => {
    if (Math.abs(c - mid) < Math.abs(centers[best] - mid)) best = i
  })
  return best
}

export function scrollForIndex(i, centers, travel, viewport, start, end) {
  const x = Math.min(Math.max(centers[i] - viewport / 2, 0), travel)
  return start + (travel ? x / travel : 0) * (end - start)
}

export const wrap = (i, n) => ((i % n) + n) % n
