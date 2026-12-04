# Section 03 "Chọn mẫu bao", làm lại

Theo brief của người dùng (tham chiếu section "YUZU ORIGINAL" của zest). Mục tiêu: bao nổi trên nền, giữa màn hình không trống, không dấu nào chạm dòng khác, không lá nào đè chữ.

## Quyết định

- **Vàng Mai không dùng đúng #C8102E.** Section 02 Phong tục ngay trên đã là #c8102e, hai section sẽ dính làm một (test `adjacentConflicts` chặn đúng lỗi này). Dùng đỏ sẫm #A30D22, sunburst #BE1A30, chữ #FFF4E0. Báo người dùng.
- **Bỏ hiệu ứng mực loang (`InkTransition`).** Brief yêu cầu nền chuyển màu 600ms, đổi cùng lúc với watermark và vật thể phụ. Nền sẽ dùng CSS transition 0.6s đã có sẵn trên `section[data-section]`. `useThemeVars` trong App áp biến màu cho cả nhánh WebGL. Xoá `InkTransition.jsx` và `inkRect` (cùng test của nó), vì không còn ai dùng.
- **Tâm sunburst và watermark khớp với bao bằng công thức, không đo DOM.** Bao đạt pose khi đỉnh section chạm đỉnh màn hình. Khi đó điểm thế giới x nằm ở `left = 50% + x / (2·halfH) · 100svh`, với halfH = tan(17.5°)·(6 − z). `poses.js` xuất `PICK_STAGE` (left/top dạng svh) cho DOM dùng; có test.
- **Bao ló hai bên là mesh 3D** đặt bằng `useAnchor` (neo DOM `pick-prev`, `pick-next`), mặt trước dùng texture hoa văn của mẫu đó. Bấm vào thì `setTheme`. Có `aria-hidden`, vì bàn phím đã có mũi tên ở thanh điều khiển.

## Thay đổi

1. `themes.js`: đổi `pickBg`/`pickInk` theo brief, thêm `pickSunburst`, `mark` (PHÚC/MAI/ĐÀO/DÊ), `blessing` (lời chúc in kèm). `lib/themeVars.js` set `--pick-sunburst`. Test: thêm kiểm `mark`, `blessing`, và nền chọn mẫu không trùng màu bao (`pickBg` ≠ `envelope`).
2. `poses.js`, pose `chon-mau`: desktop `position [1.1, 0, 0.4]`, `rotation [TAU, TAU − 0.44, −0.3]` (xoay Y −25°, nghiêng 17°), `scale 1.24` (cao ~70vh), `orbit: 1`. Mobile `position [0, 0.85, 0.4]`, `scale 0.8` (~45vh). Thêm trường `orbit` (0 ở các section khác) vào `tweenVars`, `sync` và nhánh `faded` → `envelopeState.orbit`.
3. `Envelope.jsx`:
   - Nhóm `flip`: đổi mẫu thì quay 0→90°, đổi texture, rồi −90°→0, tổng 600ms. Texture và màu dùng `shown` (cập nhật ở giữa vòng lật). Reduced-motion thì đổi ngay.
   - Nghiêng theo chuột: cộng `pointer.x·0.25` vào xoay Y, `−pointer.y·0.15` vào xoay X.
   - Hover thì `useStore.setState({ envelopeHover })` để hiện tooltip.
   - `Sticker` đưa vào trong nhóm lắc/lật, đặt đè góc trên phải mặt trước (`[0.42, 0.86, D/2 + 0.02]`, bán kính 0.2).
4. `patterns.js` `drawSticker`: chữ vòng "LỘC ĐINH MÙI · 2027 · AN KHANG · ", giữa là chữ "Lộc" (Dancing Script). Bỏ ngôi sao.
5. `three/Orbiters.jsx` (mới): nằm trong group pose của bao, 4 vật bay theo quỹ đạo elip quanh bao, scale theo `envelopeState.orbit`. Đổi theo mẫu: Đỏ Phúc thì đồng xu (dùng lại `coinShape` từ `Coins.jsx`) và mây (3 khối cầu kem); Vàng Mai thì bông mai 5 cánh; Hồng Đào thì bông đào; Dê thì dê mini (cầu len + đầu + sừng nón) và cỏ (nón xanh). Bông hoa dùng `petalGeometry` của `BlossomBranch` (xuất ra).
6. `three/PeekEnvelopes.jsx` (mới): 2 bao nhỏ (mẫu trước/sau), RoundedBox màu bao + mặt texture hoa văn, nghiêng ±0.5, mờ 45%; neo `pick-prev`/`pick-next`; bấm thì đổi mẫu. Chỉ render trên desktop (Scene đã có `mobile`).
7. `Petals.jsx`: khi `#chon-mau` phủ ≥ 50% màn hình thì ẩn 60% số lá (`i % 5 < 3`) và ẩn lá có toạ độ màn hình nằm trong cột chữ (NDC x < −0.1, chỉ desktop); scale damp về 0 cho mượt.
8. `PickDesign.jsx`, viết lại:
   - Lưới `md:grid-cols-12`: chữ ở `col-span-5`, sân khấu ở `col-start-6 col-span-7` (chứa neo `pick-prev`/`pick-next`, tooltip).
   - Lớp nền (z-0, sau canvas): `.sunburst` 60s màu `--pick-sunburst`, watermark `mark` viền 2px, opacity 15%, cỡ `min(58svh, 24vw)`, cả hai đặt theo `PICK_STAGE`.
   - Nhãn, rồi `mt-8` tới tiêu đề. Tiêu đề `leading-[0.95] pt-[0.3em]`, chữ tách từng ký tự (từ nào giữ nguyên dòng), đổi mẫu thì chữ cũ trượt lên mờ dần, chữ mới trượt từ dưới lên, stagger 40ms (`AnimatePresence mode="wait"`).
   - Mô tả, thẻ "Lời chúc in kèm" viền đứt, thang điểm, "Hợp với".
   - Số "01 / 04" chạy số (chữ số trượt dọc).
   - Thanh điều khiển: một viên thuốc `bg-white/15 backdrop-blur` gồm ← (40px, không viền) + 4 chấm 28px (đang chọn có vòng 2px màu chữ) + →. Bên cạnh là nút "Nhận lì xì mẫu này →" (`hard-shadow`, `href="#nhan-li-xi"`). Mobile thì `sticky bottom-4`.
   - Bỏ dòng "Hoặc bấm thẳng vào bao lì xì", thay bằng tooltip "Bấm để đổi mẫu" khi hover bao.
   - Mobile (<768px): bao ở trên (`pt-[52svh]`), chữ ở dưới, không có bao ló.
   - `MotionConfig reducedMotion="user"`: chỉ còn fade.
9. `Scene.jsx`: bỏ `InkTransition`, thêm `Orbiters` (trong Envelope) và `PeekEnvelopes`.

## Nghiệm thu

- `npm test`, `npm run build`.
- Playwright headless (bản đã cài ở scratchpad phiên trước): chụp section ở 4 mẫu, 1440×900 và 390×844, lưu `docs/screenshots/chon-mau-{desktop,mobile}-{1..4}.png`.
- Đo bằng script: hộp chữ tiêu đề không giao hộp nhãn/mô tả; tên mẫu không tràn cột chữ; không tràn ngang.
- Tự xem ảnh theo tiêu chí: bao nổi trên nền, giữa không trống, không dấu chạm dòng, không lá đè chữ.
