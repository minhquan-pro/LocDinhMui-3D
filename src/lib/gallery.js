// Dải ảnh #khoanh-khac chỉ ghim, cuộn ngang (và đổi màu theo ảnh) ở màn rộng khi không giảm chuyển động
export const PIN_QUERY = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)'

export const HEIGHT_VH = { sm: 30, md: 40, lg: 52, xl: 58 }

export function ratio(aspect) {
  const [a, b] = aspect.split('/').map(Number)
  return a / b
}

// Production đọc ảnh từ S3 (.env.production); dev/test dùng public/gallery
export const GALLERY_BASE = import.meta.env.VITE_GALLERY_BASE ?? '/gallery'

export const imgUrl = (id, w, ext) => `${GALLERY_BASE}/${id}-${w}.${ext}`

export function srcSet(id, ext, widths) {
  return widths.map((w) => `${imgUrl(id, w, ext)} ${w}w`).join(', ')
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

// Hai mục kề nhau kẹp tâm màn hình (centers tăng dần) và trọng số t của mục sau: t = d_trước / (d_trước + d_sau)
export function blendAt(centers, mid) {
  const k = centers.findIndex((c) => c >= mid)
  if (k === 0) return [0, 0, 0]
  if (k === -1) return [centers.length - 1, centers.length - 1, 0]
  const span = centers[k] - centers[k - 1]
  return span ? [k - 1, k, (mid - centers[k - 1]) / span] : [k, k, 0]
}
