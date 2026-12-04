export function Lantern({ className = '', delay = 0 }) {
  return (
    <svg viewBox="0 0 80 210" className={`splash-shadow ${className}`} aria-hidden="true">
      <g className="splash-swing" style={{ animationDelay: `${delay}s` }}>
        <line x1="40" y1="0" x2="40" y2="48" stroke="#7a0f14" strokeWidth="2" />
        <rect x="26" y="46" width="28" height="10" rx="2" fill="#E8B64C" />
        <ellipse cx="40" cy="98" rx="36" ry="44" fill="#D7192F" />
        <ellipse cx="40" cy="98" rx="36" ry="44" fill="none" stroke="#9e0f1c" strokeWidth="2" />
        <ellipse cx="40" cy="98" rx="20" ry="44" fill="none" stroke="#9e0f1c" strokeWidth="1.6" />
        <line x1="40" y1="54" x2="40" y2="142" stroke="#9e0f1c" strokeWidth="1.6" />
        <ellipse cx="28" cy="84" rx="6" ry="16" fill="#ff6b6b" opacity="0.45" />
        <circle cx="40" cy="98" r="16" fill="#FFD23F" />
        <text x="40" y="102" textAnchor="middle" fontFamily="'Be Vietnam Pro'" fontWeight="900" fontSize="10.5" fill="#C8102E">
          Phúc
        </text>
        <rect x="26" y="140" width="28" height="10" rx="2" fill="#E8B64C" />
        <path d="M33 150 L31 200 M37 150 L36 204 M40 150 L40 206 M43 150 L44 204 M47 150 L49 200" stroke="#E8B64C" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </svg>
  )
}
