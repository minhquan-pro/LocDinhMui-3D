export const SECTIONS = [
  { id: 'hero', label: 'XUÂN ĐINH MÙI', bg: null, ink: null, themed: 'hero', layout: 'split-hero' },
  { id: 'nam-dinh-mui', label: 'NĂM ĐINH MÙI', bg: '#fff4e0', ink: '#1a1a1a', layout: 'split-text' },
  { id: 'lich-tet', label: 'LỊCH TẾT ĐINH MÙI', bg: '#3f7a4c', ink: '#fff4e0', layout: 'timeline' },
  { id: 'phong-tuc', label: 'PHONG TỤC', bg: '#c8102e', ink: '#fff4e0', layout: 'grid' },
  { id: 'khoanh-khac', label: 'TẾT TRONG TỪNG KHOẢNH KHẮC', bg: '#fff4e0', ink: '#1a1a1a', layout: 'gallery' },
  { id: 'mam-ngu-qua', label: 'MÂM NGŨ QUẢ', bg: '#4a0a0d', ink: '#fff4e0', layout: 'altar' },
  { id: 'chon-mau', label: 'CHỌN MẪU BAO', bg: null, ink: null, themed: 'pick', layout: 'showcase' },
  { id: 'nhan-li-xi', label: 'NHẬN LÌ XÌ', bg: '#0f1b3d', ink: '#fff4e0', layout: 'card' },
  { id: 'gieo-que', label: 'GIEO QUẺ ĐẦU NĂM', bg: '#3b2314', ink: '#fff4e0', layout: 'oracle' },
  { id: 'dem-nguoc', label: 'ĐẾM NGƯỢC', bg: '#7a0f14', ink: '#fff4e0', layout: 'countdown' },
]

export function resolveSections(theme) {
  return SECTIONS.map((s) => (s.bg ? s : { ...s, bg: theme[`${s.themed}Bg`], ink: theme[`${s.themed}Ink`] }))
}

export function cssColors(section) {
  return section.bg ? { bg: section.bg, ink: section.ink } : { bg: `var(--${section.themed}-bg)`, ink: `var(--${section.themed}-ink)` }
}

export function adjacentConflicts(list) {
  const issues = []
  for (let i = 1; i < list.length; i++) {
    const [a, b] = [list[i - 1], list[i]]
    if (a.bg.toLowerCase() === b.bg.toLowerCase()) issues.push(`${a.id}/${b.id} bg`)
    if (a.layout === b.layout) issues.push(`${a.id}/${b.id} layout`)
  }
  return issues
}
