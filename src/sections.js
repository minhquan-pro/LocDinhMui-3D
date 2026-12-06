import { luminance } from './lib/contrast.js'
import { cssOklch, oklchToHex } from './lib/oklch.js'
import LICH_COLORS from './data/lich-colors.json'
import GALLERY_COLORS from './data/gallery-colors.json'

const KK_AVG = oklchToHex(GALLERY_COLORS.avg.bg)

export const SECTIONS = [
  { id: 'hero', label: 'XUÂN ĐINH MÙI', bg: null, ink: null, themed: 'hero', layout: 'split-hero' },
  { id: 'nam-dinh-mui', label: 'NĂM ĐINH MÙI', bg: '#fff4e0', ink: '#1a1a1a', layout: 'split-text' },
  // Tường lịch đổi màu theo ảnh từng tờ; mép dưới dừng ở màu tờ cuối (Rằm tháng Giêng) cho dải gradient #phong-tuc
  { id: 'lich-tet', label: 'LỊCH TẾT ĐINH MÙI', bg: '#f6e7c1', ink: '#2B1D14', layout: 'calendar', endBg: cssOklch(LICH_COLORS['ram-thang-gieng'].bg) },
  { id: 'phong-tuc', label: 'PHONG TỤC', bg: '#c8102e', ink: '#fff4e0', layout: 'grid' },
  // Nền tĩnh = màu trung bình 12 ảnh; dải cuộn ngang (Moments.jsx) tự đổi màu theo ảnh ở giữa và đặt --kk-end = màu ảnh cuối
  { id: 'khoanh-khac', label: 'TẾT TRONG TỪNG KHOẢNH KHẮC', bg: KK_AVG, ink: GALLERY_COLORS.avg.ink, layout: 'gallery', endBg: `var(--kk-end, ${KK_AVG})` },
  { id: 'tet-xua-nay', label: 'TẾT XƯA – TẾT NAY', bg: '#F3E6C8', ink: '#2B1D14', layout: 'compare' },
  { id: 'am-thuc', label: 'ẨM THỰC TẾT', bg: '#FFF4E0', ink: '#1A1A1A', layout: 'regions' },
  { id: 'chon-mau', label: 'CHỌN MẪU BAO', bg: null, ink: null, themed: 'pick', layout: 'showcase' },
  { id: 'nhan-li-xi', label: 'NHẬN LÌ XÌ', bg: '#0f1b3d', ink: '#fff4e0', layout: 'card' },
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

// Màu nền/chữ chung của trang khi section `id` đang hiện; tone quyết định menu đảo màu
export function pageColors(theme, id) {
  const list = resolveSections(theme)
  const s = list.find((x) => x.id === id) ?? list[0]
  return { bg: s.bg, ink: s.ink, tone: luminance(s.bg) > 0.4 ? 'light' : 'dark' }
}
