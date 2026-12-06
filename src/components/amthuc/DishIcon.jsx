// Icon nét nhỏ cho món ăn #am-thuc
const ICONS = {
  // bánh chưng: khối vuông buộc lạt chữ thập
  chung: (
    <>
      <rect x="5" y="5" width="22" height="22" rx="2" />
      <path d="M16 5v22M5 16h22" />
    </>
  ),
  // bánh tét: đòn trụ dài buộc lạt
  tet: (
    <>
      <rect x="3" y="10" width="26" height="12" rx="6" />
      <path d="M10 10v12M16 10v12M22 10v12" />
    </>
  ),
  // giò / tré: khoanh tròn cắt lát
  gio: (
    <>
      <circle cx="16" cy="16" r="11" />
      <circle cx="16" cy="16" r="6" />
      <path d="M13 14h.01M18 18h.01M17 13h.01" />
    </>
  ),
  // dưa hành / củ kiệu: củ hành
  hanh: (
    <>
      <path d="M16 6c-6 6-9 10-9 14a9 9 0 0 0 18 0c0-4-3-8-9-14z" />
      <path d="M16 6V3M12 27c-2 1-2 2-1 3M20 27c2 1 2 2 1 3" />
    </>
  ),
  // canh: bát canh bốc hơi
  canh: (
    <>
      <path d="M4 15h24a12 10 0 0 1-24 0z" />
      <path d="M11 11c-1-2 1-3 0-5M16 11c-1-2 1-3 0-5M21 11c-1-2 1-3 0-5" />
    </>
  ),
  // hũ: dưa món, thịt ngâm nước mắm
  hu: (
    <>
      <path d="M10 8h12M11 8c-4 3-5 7-5 11a10 8 0 0 0 20 0c0-4-1-8-5-11" />
      <path d="M8 6h16" />
      <path d="M9 19h14" />
    </>
  ),
  // thịt kho hột vịt: nồi kho với trứng
  kho: (
    <>
      <path d="M4 14h24v8a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z" />
      <path d="M4 17H1M28 17h3" />
      <ellipse cx="12" cy="12" rx="4" ry="5" />
      <ellipse cx="21" cy="12" rx="4" ry="5" />
    </>
  ),
}

export default function DishIcon({ name, className = '' }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {ICONS[name]}
    </svg>
  )
}
