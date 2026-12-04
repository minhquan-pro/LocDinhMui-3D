export default function SectionLabel({ index, label, className = '' }) {
  return (
    <p className={`font-mono text-xs font-medium tracking-[0.25em] uppercase opacity-80 ${className}`}>
      {index} / {label}
    </p>
  )
}
