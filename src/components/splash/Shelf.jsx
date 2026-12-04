function MamNguQua({ className }) {
  return (
    <svg viewBox="0 0 220 150" className={className} aria-hidden="true">
      <ellipse cx="110" cy="130" rx="100" ry="16" fill="#9e0f1c" />
      <path d="M14 122 Q110 150 206 122 L196 132 Q110 160 24 132Z" fill="#E8B64C" />
      <circle cx="110" cy="72" r="44" fill="#7FB24A" />
      <circle cx="96" cy="58" r="12" fill="#A6CF6B" opacity="0.7" />
      <path d="M110 30 q4 -10 10 -12" stroke="#5c7a2e" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M30 118 C 40 70, 70 60, 78 92 C 66 80, 50 92, 44 120Z" fill="#FFD23F" stroke="#E0A800" strokeWidth="2" />
      <path d="M44 120 C 52 78, 80 70, 86 100 C 74 92, 60 100, 58 122Z" fill="#FFE066" stroke="#E0A800" strokeWidth="2" />
      <ellipse cx="160" cy="104" rx="28" ry="20" fill="#E23D6F" />
      <path d="M140 92 l-10 -8 M156 86 l-2 -12 M174 90 l8 -9 M184 104 l12 -2" stroke="#7FB24A" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="70" cy="114" rx="20" ry="13" fill="#F28C28" />
      <circle cx="132" cy="118" r="11" fill="#C8102E" />
      <circle cx="148" cy="124" r="9" fill="#C8102E" />
    </svg>
  )
}

function HuMut({ className }) {
  return (
    <svg viewBox="0 0 100 130" className={className} aria-hidden="true">
      <rect x="22" y="8" width="56" height="16" rx="4" fill="#C8102E" />
      <rect x="18" y="20" width="64" height="8" rx="3" fill="#9e0f1c" />
      <path d="M20 30 Q12 34 12 50 L12 110 Q12 124 28 124 L72 124 Q88 124 88 110 L88 50 Q88 34 80 30Z" fill="#fff6e8" opacity="0.55" stroke="#ffffff" strokeWidth="2" />
      {[[30, 108, '#FFD23F'], [50, 112, '#F28C28'], [70, 106, '#9ad48a'], [38, 92, '#ffd1dc'], [60, 94, '#E23D6F'], [28, 76, '#f5e3b3'], [48, 78, '#9ad48a'], [68, 80, '#FFD23F'], [40, 62, '#F28C28'], [62, 64, '#ffd1dc']].map(([x, y, c]) => (
        <rect key={`${x}-${y}`} x={x - 8} y={y - 6} width="16" height="12" rx="3" fill={c} transform={`rotate(${(x * 7) % 40 - 20} ${x} ${y})`} />
      ))}
      <rect x="22" y="40" width="7" height="60" rx="3" fill="#ffffff" opacity="0.5" />
    </svg>
  )
}

function AmTra({ className }) {
  return (
    <svg viewBox="0 0 200 120" className={className} aria-hidden="true">
      <path d="M18 66 Q6 60 4 46 Q14 50 24 60" fill="none" stroke="#2f5d62" strokeWidth="6" strokeLinecap="round" />
      <path d="M110 60 Q128 56 128 76 Q128 92 108 92" fill="none" stroke="#2f5d62" strokeWidth="7" />
      <path d="M22 58 Q22 34 66 34 Q110 34 110 58 L106 96 Q104 110 88 110 L44 110 Q28 110 26 96Z" fill="#3E9E92" />
      <path d="M36 60 Q66 70 98 60" stroke="#fff4e0" strokeWidth="3" fill="none" opacity="0.8" />
      <ellipse cx="66" cy="34" rx="26" ry="7" fill="#2f5d62" />
      <circle cx="66" cy="24" r="6" fill="#2f5d62" />
      <ellipse cx="46" cy="76" rx="8" ry="16" fill="#ffffff" opacity="0.25" />
      {[150, 182].map((x) => (
        <g key={x}>
          <path d={`M${x - 15} 84 L${x - 11} 108 Q${x} 114 ${x + 11} 108 L${x + 15} 84Z`} fill="#3E9E92" />
          <ellipse cx={x} cy="84" rx="15" ry="4" fill="#7a3b1a" />
          <ellipse cx={x} cy="110" rx="13" ry="3" fill="#2f5d62" />
        </g>
      ))}
    </svg>
  )
}

export function Shelf() {
  return (
    <div className="absolute inset-x-0 bottom-0 h-[24svh] min-h-36">
      <MamNguQua className="splash-shadow absolute bottom-[3.2svh] left-[3vw] w-[clamp(120px,13vw,220px)]" />
      <HuMut className="splash-shadow absolute bottom-[3.2svh] right-[13vw] w-[clamp(56px,5.5vw,96px)]" />
      <AmTra className="splash-shadow absolute bottom-[3.2svh] right-[2.5vw] w-[clamp(110px,10vw,180px)]" />
      <div className="absolute inset-x-0 bottom-0 h-[3.4svh] bg-gradient-to-b from-[#8a4b2a] to-[#5a2e18] shadow-[0_-3px_0_#a8643a]" />
    </div>
  )
}
