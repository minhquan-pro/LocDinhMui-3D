import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import { SECTIONS, pageColors } from '../sections.js'

gsap.registerPlugin(ScrollTrigger)

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Theo dõi section chạm vạch 60% màn hình và đặt --page-bg / --page-ink trên <html> cho menu,
// con trỏ, footer, cánh hoa. Nền section do từng section tự tô (Section.jsx).
export default function PageColors() {
  const themeIndex = useStore((s) => s.themeIndex)
  const active = useStore((s) => s.activeSection)
  const night = useStore((s) => s.lichNight)
  const first = useRef(true)

  useEffect(() => {
    const triggers = SECTIONS.map(({ id }) =>
      ScrollTrigger.create({
        trigger: `#${id}`,
        start: 'top 60%',
        end: 'bottom 60%',
        // Tính sau các section ghim (Lịch Tết, Khoảnh khắc) để vị trí đã gồm phần pin-spacer
        refreshPriority: -1,
        onToggle: (self) => self.isActive && useStore.setState({ activeSection: id }),
      }),
    )
    return () => triggers.forEach((t) => t.kill())
  }, [])

  useEffect(() => {
    const { bg, ink, tone } = pageColors(themes[themeIndex], active, night)
    const root = document.documentElement
    root.dataset.pageTone = tone
    useStore.setState({ pageInk: ink })
    gsap.to(root, {
      '--page-bg': bg,
      '--page-ink': ink,
      duration: reduce || first.current ? 0 : 0.6,
      ease: 'power2.out',
      overwrite: true,
    })
    first.current = false
  }, [themeIndex, active, night])

  return null
}
