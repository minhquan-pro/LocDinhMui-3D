const base = {
  viewBox: '0 0 64 64',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  className: 'size-16',
}

function CaChep() {
  return (
    <svg {...base}>
      <path d="M12 36c6-12 18-17 30-13 4 1 7 4 9 7-3 4-7 7-12 8-11 3-21 2-27-2z" />
      <path d="M12 36l-7-9 1 11-5 8 11-5" />
      <path d="M28 23c2-5 7-8 12-8-1 4-2 7-4 9" />
      <circle cx="44" cy="29" r="1.6" fill="currentColor" />
      <path d="M50 36c3 2 6 2 9 1" />
    </svg>
  )
}

function MamCom() {
  return (
    <svg {...base}>
      <path className="lich-khoi" d="M24 22c-3-4 3-6 0-10" />
      <path className="lich-khoi [animation-delay:0.8s]" d="M32 20c-3-4 3-6 0-10" />
      <path className="lich-khoi [animation-delay:1.6s]" d="M40 22c-3-4 3-6 0-10" />
      <path d="M24 30v-6M32 30v-8M40 30v-6" />
      <path d="M8 44h48" />
      <path d="M12 44c0 6 9 10 20 10s20-4 20-10" />
      <path d="M17 44c0-5 4-8 9-8s9 3 9 8M33 44c0-4 3-7 7-7s7 3 7 7" />
    </svg>
  )
}

function PhaoHoa() {
  const burst = (cx, cy, r, delay) => (
    <g className="lich-phao" style={{ animationDelay: `${delay}s`, transformOrigin: `${cx}px ${cy}px` }}>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <path
            key={i}
            d={`M${cx + Math.cos(a) * r * 0.4} ${cy + Math.sin(a) * r * 0.4}L${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}`}
          />
        )
      })}
    </g>
  )
  return (
    <svg {...base}>
      {burst(20, 22, 12, 0)}
      {burst(44, 18, 10, 0.7)}
      {burst(40, 42, 9, 1.4)}
      <path d="M20 58V40M40 58v-6" strokeDasharray="2 4" />
    </svg>
  )
}

function NhaNoi() {
  return (
    <svg {...base}>
      <path d="M6 30L32 10l26 20" />
      <path d="M12 26v28h40V26" />
      <path d="M27 54V40h10v14" />
      <path d="M18 34h5v5h-5zM41 34h5v5h-5z" />
    </svg>
  )
}

function NhaNgoai() {
  return (
    <svg {...base}>
      <path d="M6 32L28 14l22 18" />
      <path d="M11 28v26h34V28" />
      <path d="M23 54V42h10v12" />
      <circle cx="52" cy="14" r="3" />
      <path d="M52 11c0-4 5-4 4 0M55 14c4 0 4 5 0 4M52 17c0 4-5 4-4 0M49 14c-4 0-4-5 0-4" />
    </svg>
  )
}

function Thay() {
  return (
    <svg {...base}>
      <path d="M6 18c9-3 18-2 26 4 8-6 17-7 26-4v32c-9-3-18-2-26 4-8-6-17-7-26-4z" />
      <path d="M32 22v32" />
      <path d="M44 6l8 8-14 14-6 2 2-6z" />
    </svg>
  )
}

function ThanTai() {
  return (
    <svg {...base}>
      <path d="M8 44c0-6 5-8 10-8 2-6 8-9 14-9s12 3 14 9c5 0 10 2 10 8-6 4-15 6-24 6S14 48 8 44z" />
      <path d="M20 38c3 3 7 4 12 4s9-1 12-4" />
      <path d="M32 6v8M26 10h12M50 14l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
    </svg>
  )
}

function Ram() {
  return (
    <svg {...base}>
      <circle cx="40" cy="22" r="14" />
      <circle cx="35" cy="18" r="2" />
      <circle cx="45" cy="27" r="3" />
      <path d="M16 20v6" />
      <path d="M8 34c0-5 4-8 8-8s8 3 8 8-4 9-8 9-8-4-8-9z" />
      <path d="M10 34h12M16 43v8M13 51h6" />
    </svg>
  )
}

export const LICH_ICONS = {
  'ca-chep': CaChep,
  'mam-com': MamCom,
  'phao-hoa': PhaoHoa,
  'nha-noi': NhaNoi,
  'nha-ngoai': NhaNgoai,
  thay: Thay,
  'than-tai': ThanTai,
  ram: Ram,
}
