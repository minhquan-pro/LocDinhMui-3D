import { SECTIONS, cssColors } from '../sections.js'
import Wave from './Wave.jsx'
import SectionLabel from './SectionLabel.jsx'

export default function Section({ id, className = '', showLabel = true, children }) {
  const index = SECTIONS.findIndex((s) => s.id === id)
  const section = SECTIONS[index]
  const next = SECTIONS[index + 1]
  const { bg, ink } = cssColors(section)

  return (
    <section id={id} data-section={id} className={`relative ${className}`} style={{ '--bg': bg, '--ink': ink }}>
      {showLabel && (
        <SectionLabel
          index={String(index).padStart(2, '0')}
          label={section.label}
          className="absolute top-24 left-4 z-20 md:left-16"
        />
      )}
      {children}
      {next && <Wave color={cssColors(next).bg} />}
    </section>
  )
}
