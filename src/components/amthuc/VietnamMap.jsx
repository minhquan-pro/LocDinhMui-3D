// Bản đồ Việt Nam cách điệu cho #am-thuc, dựng từ toạ độ [kinh độ, vĩ độ] đơn giản hoá (không dùng cho mục đích đo đạc).
// Chia ba miền theo cách gọi phổ thông: Bắc tới Ninh Bình, Trung từ Thanh Hoá tới Bình Thuận (gồm Tây Nguyên), Nam còn lại.
// Luôn vẽ quần đảo Hoàng Sa và Trường Sa.
const K = 38
const LON0 = 101.8
const LAT0 = 23.7
const p = ([lon, lat]) => [((lon - LON0) * K * 0.96).toFixed(1), ((LAT0 - lat) * K).toFixed(1)]
const path = (pts) => 'M' + pts.map((pt) => p(pt).join(' ')).join('L') + 'Z'

// Bờ biển từ Móng Cái xuống Hà Tiên
const C1 = [106.05, 19.95] // ranh Ninh Bình – Thanh Hoá trên bờ biển
const C2 = [107.6, 10.62] // ranh Bình Thuận – Bà Rịa
const COAST_N = [
  [108.05, 21.55],
  [107.4, 21.25],
  [107.0, 20.95],
  [106.75, 20.7],
  [106.5, 20.25],
]
const COAST_C = [
  [105.85, 19.4],
  [105.75, 18.85],
  [106.2, 18.3],
  [106.45, 18.0],
  [106.65, 17.45],
  [107.1, 16.95],
  [107.6, 16.5],
  [108.25, 16.05],
  [108.7, 15.45],
  [108.95, 15.05],
  [109.2, 14.0],
  [109.3, 13.1],
  [109.2, 12.25],
  [109.15, 11.8],
  [108.95, 11.45],
  [108.55, 11.15],
  [108.1, 10.92],
]
const COAST_S = [
  [107.1, 10.35],
  [106.75, 10.15],
  [106.65, 9.85],
  [106.25, 9.5],
  [105.7, 9.2],
  [105.1, 8.65],
  [104.75, 8.58],
  [104.8, 9.0],
  [104.85, 9.6],
  [105.08, 10.0],
  [104.6, 10.25],
  [104.48, 10.42],
]
// Biên giới đất liền từ Hà Tiên ngược lên Móng Cái
const W2 = [106.9, 12.15] // ranh Bình Phước – Đắk Nông
const W1 = [104.6, 20.7] // ranh Sơn La – Thanh Hoá
const BORDER_S = [
  [105.05, 10.9],
  [105.8, 11.0],
  [106.1, 11.4],
  [106.45, 11.95],
]
const BORDER_C = [
  [107.45, 12.3],
  [107.6, 13.0],
  [107.45, 13.9],
  [107.55, 14.7],
  [107.3, 15.4],
  [107.2, 16.2],
  [106.6, 16.55],
  [106.0, 17.4],
  [105.3, 18.2],
  [104.4, 18.9],
  [103.9, 19.25],
  [104.2, 19.6],
  [104.9, 20.15],
]
const BORDER_N = [
  [104.0, 20.9],
  [103.2, 20.75],
  [102.9, 21.2],
  [102.15, 22.35],
  [102.6, 22.75],
  [103.5, 22.6],
  [104.0, 22.75],
  [104.8, 22.9],
  [105.35, 23.38],
  [106.0, 22.95],
  [106.7, 22.85],
  [106.6, 22.3],
  [106.95, 21.9],
  [107.4, 21.65],
]

export const REGION_PATHS = {
  bac: path([...COAST_N, C1, W1, ...BORDER_N]),
  trung: path([C1, ...COAST_C, C2, W2, ...BORDER_C, W1]),
  nam: path([C2, ...COAST_S, ...BORDER_S, W2]),
}

const PINS = { bac: [105.85, 21.03], trung: [107.58, 16.46], nam: [106.7, 10.78] }
const HOANG_SA = [
  [111.6, 16.5],
  [112.3, 16.85],
  [111.2, 15.8],
  [112.0, 16.05],
  [112.7, 16.6],
  [111.8, 16.95],
]
const TRUONG_SA = [
  [114.3, 11.4],
  [113.9, 10.2],
  [114.4, 10.6],
  [112.85, 8.65],
  [114.0, 9.3],
  [115.0, 10.8],
  [114.9, 9.9],
  [113.4, 9.8],
]
const OTHER_ISLANDS = [
  [104.0, 10.2],
  [106.6, 8.68],
  [107.75, 20.12],
] // Phú Quốc, Côn Đảo, Bạch Long Vĩ

const SEA = p([110.6, 13.6])

const FILL = { bac: '#f2c6b4', trung: '#f3dc9c', nam: '#bfdcc4' }
const FILL_ON = { bac: '#c8102e', trung: '#c9921c', nam: '#2f7a52' }

function Islands({ pts, label, at }) {
  const [lx, ly] = p(at)
  return (
    <g>
      {pts.map((pt, i) => {
        const [x, y] = p(pt)
        return <circle key={i} cx={x} cy={y} r="2.2" fill="#1a1a1a" />
      })}
      <text x={lx} y={ly} fontSize="13" fill="#1a1a1a" className="font-mono" textAnchor="middle">
        {label}
      </text>
    </g>
  )
}

export default function VietnamMap({ regions, active, onSelect, compact = false, className = '' }) {
  return (
    <svg viewBox="0 0 540 600" className={className} role="group" aria-label="Bản đồ Việt Nam: chọn miền">
      {!compact && (
        <text x={SEA[0]} y={SEA[1]} fontSize="14" fill="#1a1a1a" opacity="0.45" fontStyle="italic">
          Biển Đông
        </text>
      )}
      {regions.map((r) => {
        const on = r.id === active
        return (
          <path
            key={r.id}
            d={REGION_PATHS[r.id]}
            role="button"
            aria-label={`${r.name}${on ? ' (đang chọn)' : ''}`}
            aria-pressed={on}
            onClick={() => onSelect(r.id)}
            className={`map-region cursor-pointer transition-[fill] duration-300 ${on ? 'is-on' : ''}`}
            fill={on ? FILL_ON[r.id] : FILL[r.id]}
            stroke="#1a1a1a"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
        )
      })}
      {OTHER_ISLANDS.map((pt, i) => {
        const [x, y] = p(pt)
        return <circle key={i} cx={x} cy={y} r="2.2" fill="#1a1a1a" />
      })}
      <Islands pts={HOANG_SA} label={compact ? 'Hoàng Sa' : 'QĐ. Hoàng Sa'} at={[112.0, 17.65]} />
      <Islands pts={TRUONG_SA} label={compact ? 'Trường Sa' : 'QĐ. Trường Sa'} at={[114.0, 12.15]} />
      {regions.map((r) => {
        const [x, y] = p(PINS[r.id])
        const on = r.id === active
        return (
          <g key={r.id} onClick={() => onSelect(r.id)} className="cursor-pointer" aria-hidden="true">
            <circle cx={x} cy={y} r={on ? 9 : 7} fill="#fff4e0" stroke="#1a1a1a" strokeWidth="2" />
            <circle cx={x} cy={y} r={on ? 4 : 3} fill={on ? FILL_ON[r.id] : '#1a1a1a'} />
            {!compact && (
              <text x={+x + 14} y={+y + 5} fontSize="15" fontWeight="700" fill="#1a1a1a" stroke="#fff4e0" strokeWidth="4" paintOrder="stroke">
                {r.city}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
