import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { screenToWorld } from './anchor.js'

export function useAnchor(name, depth = 0) {
  const ref = useRef()
  const el = useRef(null)
  const { size, camera } = useThree()

  useFrame(() => {
    const group = ref.current
    if (!group) return
    if (!el.current?.isConnected || el.current.offsetParent === null) {
      el.current = [...document.querySelectorAll(`[data-anchor="${name}"]`)].find((e) => e.offsetParent !== null) ?? null
    }
    const r = el.current?.getBoundingClientRect()
    const onScreen = r && r.width > 0 && r.bottom > -200 && r.top < size.height + 200
    group.visible = Boolean(onScreen)
    if (!onScreen) return
    const [x, y] = screenToWorld(
      { x: r.left + r.width / 2, y: r.top + r.height / 2 },
      size,
      { fov: camera.fov, z: camera.position.z },
      depth,
    )
    group.position.set(x, y, depth)
  })

  return ref
}
