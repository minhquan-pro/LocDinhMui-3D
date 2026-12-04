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
