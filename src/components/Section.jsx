import { SECTIONS, cssColors, resolveSections } from '../sections.js'
import { useStore } from '../store.js'
import { themes } from '../themes.js'
import Wave from './Wave.jsx'

// Mỗi section tự tô nền đặc (--bg); 30vh đầu là gradient từ màu section trên (--prev-bg) sang màu mình.
// Section mang mẫu bao dùng biến CSS (var(--hero-bg)…) nên đổi mẫu chỉ ảnh hưởng hero, #chon-mau và dải gradient ngay dưới chúng.
export default function Section({ id, className = '', style, children }) {
  const themeIndex = useStore((s) => s.themeIndex)
  const index = SECTIONS.findIndex((s) => s.id === id)
  const section = resolveSections(themes[themeIndex])[index]
  const prev = SECTIONS[index - 1]
  const bg = cssColors(SECTIONS[index]).bg
  // Mép răng cưa như tem thay sóng, ở cả mép trên và mép dưới của section có edge: 'perf'
  const perf = SECTIONS[index].edge === 'perf' || prev?.edge === 'perf'

  return (
    <section
      id={id}
      data-section={id}
      data-bg={section.bg}
      data-ink={section.ink}
      data-edge={perf ? 'perf' : undefined}
      className={`relative ${className}`}
      style={{ ...style, '--bg': bg, '--ink': cssColors(SECTIONS[index]).ink, '--prev-bg': prev ? (prev.endBg ?? cssColors(prev).bg) : bg }}
    >
      {prev &&
        (perf ? (
          <div aria-hidden="true" className="perf-edge pointer-events-none absolute inset-x-0 -top-px z-0" style={{ background: 'var(--prev-bg)' }} />
        ) : (
          <Wave color="var(--prev-bg)" />
        ))}
      {children}
    </section>
  )
}
