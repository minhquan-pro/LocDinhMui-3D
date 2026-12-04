export function BanhIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 120 110" className={className} aria-hidden="true">
      <path d="M60 8 L112 34 L60 60 L8 34Z" fill="#4E8B3A" />
      <path d="M8 34 L60 60 L60 102 L8 76Z" fill="#2F6B2F" />
      <path d="M112 34 L60 60 L60 102 L112 76Z" fill="#3B7A34" />
      <path d="M34 21 L86 47 M86 21 L34 47" stroke="#E9DDB5" strokeWidth="5" />
      <path d="M34 47 L34 89 M86 47 L86 89" stroke="#E9DDB5" strokeWidth="5" />
      <circle cx="60" cy="34" r="5" fill="none" stroke="#E9DDB5" strokeWidth="3" />
    </svg>
  )
}

export function BanhLoader() {
  return (
    <div role="status" className="pointer-events-none fixed inset-0 z-[5] grid place-items-center">
      <div className="flex flex-col items-center gap-3">
        <BanhIcon className="banh-spin size-16" />
        <span className="font-mono text-xs tracking-[0.25em] uppercase">Đang gói bánh…</span>
      </div>
    </div>
  )
}
