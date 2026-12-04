# Thanh chọn mẫu bao (Hero) — làm gọn

Mục tiêu: thanh chọn mẫu ở Hero thành điều khiển phụ, gọn, ô đang chọn mang màu của mẫu.

## Thay đổi

- `themes.js`: thêm `swatch` cho mỗi mẫu (#C8102E, #E8B64C, #E05A7A, #3E9E92); test kiểm tra đúng 4 màu.
- `package.json`: thêm `framer-motion` (người dùng chọn, dù thêm khoảng 35 kB gzip).
- `Hero.jsx`, thanh chọn:
  - Khối bọc căn phải ở desktop (`sm:justify-end`), phía trên có nhãn mono 11px "CHỌN MẪU BAO / HOẶC CHẠM VÀO BAO" (desktop); mobile hiện tên mẫu đang chọn.
  - Khung: `inline-flex`, bo tròn, nền #FFF4E0/90 + backdrop-blur, viền 1px đen 10%, bóng 0 2px 12px rgba(0,0,0,.08), p-1, gap-1.
  - Ô: 14px, weight 500 (đang chọn 600), padding 8×14, chữ đen 60%, hover chuyển đen.
  - Nền ô đang chọn: `motion.span layoutId`, nền = swatch 15%, viền trong 1.5px swatch; spring 400/32; `MotionConfig reducedMotion="user"` để tắt khi reduced-motion.
  - Chấm 10px (mobile 28px), không viền, vòng `0 0 0 3px` swatch 20%.
  - Mobile <640px: ẩn chữ bằng `max-sm:sr-only`, nút 44×44.
  - A11y: `role="radiogroup"`, `role="radio"` + `aria-checked`, roving tabIndex, phím ←/→ đổi mẫu và chuyển focus, focus-visible ring.
- State vẫn là `useStore.setTheme` (bao 3D và mực loang đã dùng sẵn).

## Nghiệm thu

- `npm test`, `npm run build`.
- Playwright (Chromium có sẵn trong cache) chụp thanh ở 1440 và 390, 4 trạng thái → `docs/screenshots/picker-*.png`.
