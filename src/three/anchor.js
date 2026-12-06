import { SECTION_IDS } from './poses.js'

export function screenToWorld({ x, y }, viewport, camera, depth = 0) {
  const halfH = Math.tan((camera.fov * Math.PI) / 360) * (camera.z - depth)
  const halfW = halfH * (viewport.width / viewport.height)
  return [((x / viewport.width) * 2 - 1) * halfW, (1 - (y / viewport.height) * 2) * halfH]
}

export function hoverOffset(current, target, delta, lambda = 6) {
  const [tx, ty] = target ?? [0, 0]
  const k = 1 - Math.exp(-lambda * delta)
  return [current[0] + (tx - current[0]) * k, current[1] + (ty - current[1]) * k]
}

// Neo của section đang chứa đường giữa màn hình → tâm (world, z=0) và scale để bao (1×2) nằm trọn trong vùng neo.
// Lớp phủ mở bao (#nhan-li-xi, bước 3) nằm ngoài các section nên được ưu tiên trước.
export function envelopeTarget(viewport, camera) {
  const overlay = document.querySelector('[data-env-overlay]')
  if (overlay) return { el: overlay, ...fitEnvelope(overlay.getBoundingClientRect(), viewport, camera) }
  const mid = viewport.height / 2
  for (const id of SECTION_IDS) {
    const r = document.getElementById(id)?.getBoundingClientRect()
    if (!r || r.top > mid || r.bottom <= mid) continue
    const el = document.getElementById(id).querySelector('[data-env-anchor]')
    if (!el || el.offsetParent === null) return null
    return { el, ...fitEnvelope(el.getBoundingClientRect(), viewport, camera) }
  }
  return null
}

export function fitEnvelope(rect, viewport, camera) {
  const [x, y] = screenToWorld({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, viewport, camera, 0)
  const perPx = (2 * Math.tan((camera.fov * Math.PI) / 360) * camera.z) / viewport.height
  return { x, y, scale: Math.min((rect.height * perPx) / 2.1, (rect.width * perPx) / 1.15) }
}
