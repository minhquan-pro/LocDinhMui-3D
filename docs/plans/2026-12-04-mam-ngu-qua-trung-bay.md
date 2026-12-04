# Section 05 "Mâm ngũ quả" — trưng bày ảnh thật

Mục tiêu: bỏ toàn bộ phần kéo thả 3D của section `mam-ngu-qua`, thay bằng một "sân khấu" kiểu bàn thờ ngày Tết: ảnh mâm ngũ quả thật ở giữa, hotspot đặt đúng trên quả, câu đối, đèn lồng, cành đào/mai, khói hương, nến; dưới là 3 thẻ nội dung.

## Ảnh

- Nguồn: https://commons.wikimedia.org/wiki/File:Mẫu_trang_trí_mâm_hoa_quả_ngày_Tết.jpg — Rachel41Ng, CC0, bản gốc 3024×3024 (đã tải về scratchpad `mam-src/mam.jpg`).
- Xuất: `public/gallery/mam-ngu-qua-{800,1600,2400}.{avif,webp}` + LQIP, ghi `src/data/mam-images.json` (thêm bộ `mam` vào `scripts/gallery-images.mjs`, cho phép bộ có `widths` riêng).
- Alt: "Mâm ngũ quả ngày Tết với bưởi, dưa hấu khắc chữ, ớt, quất và táo bày trên khay mây tre".

## Hotspot (toạ độ % ảnh, đã soát bằng ảnh lưới 10% và ảnh cắt phóng to)

| id | quả | x | y | thẻ | ý nghĩa |
|---|---|---|---|---|---|
| buoi | Bưởi (chồng 4 quả trên cùng) | 47 | 23 | trái | tròn đầy, sum vầy, cả nhà đông đủ |
| dua-hau | Dưa hấu khắc chữ | 70 | 45 | phải | ruột đỏ là đỏ vận, khắc chữ Phúc Lộc để cầu may |
| phat-thu | Phật thủ (giữa mâm) | 43 | 48 | trái | bàn tay Phật che chở, ban phúc lành cho cả nhà |
| tao | Táo (đĩa bên trái) | 24 | 57 | trái | chữ Phú (giàu có) trong lời chúc đầu năm |
| ot | Ớt (cắm thẳng trên khay) | 78 | 66 | phải | đỏ rực, mong một năm sung túc, đủ đầy |
| quat | Quất (góc dưới phải) | 83 | 86 | phải | đọc gần chữ Cát, cả năm may mắn |

Không chú thích nho, chuối xanh, dứa, dâu (có trong ảnh nhưng giữ tối đa 6 điểm). Thẻ có `cardY` riêng (trái 18/46/74, phải 30/58/86) để không chồng nhau; đường dẫn là SVG nối chấm → mép thẻ.

## Bước — Task 1 (dựng section)

1. Ảnh: chạy script bộ `mam`, kiểm 6 file + json.
2. Dữ liệu `src/data/mamNguQua.js`: giữ `MAM`, `REGIONS`, `FRUITS` (dùng cho thẻ Miền Bắc/Nam); thêm `MAM_PHOTO` (alt, tác giả, link file, giấy phép), `HOTSPOTS`, `NGU_HANH` (Kim trắng, Mộc xanh, Thủy đen, Hỏa đỏ, Thổ vàng), `COUPLETS`. Test: toạ độ trong 0–100, NFC, đủ file ảnh.
3. `src/sections/FruitTray.jsx` → `src/sections/MamNguQua.jsx`:
   - Nền radial #7A0F14 → #4A0A0D, lớp hoa văn mây (SVG pattern, nhũ vàng 8%), vân giấy (feTurbulence), chữ nền "NGŨ QUẢ" viền nhũ (text-stroke) 12%.
   - Nhãn "05 / MÂM NGŨ QUẢ" + tiêu đề "Năm quả, năm lời chúc." căn giữa trên ảnh (Section `showLabel={false}`; đổi label trong `sections.js`).
   - Ảnh ~45vw (max 46rem) bo góc lớn, khung kép nhũ có hoa văn góc, quầng sáng + bóng sâu; ghi nguồn dưới ảnh.
   - Hotspot nhấp nháy + thẻ chú thích trái/phải; hover/focus chấm → thẻ sáng, lớp ảnh phóng 1.25 cắt `clip-path: circle()` quanh quả.
   - Hai dải câu đối dọc (tái dùng `CoupletScroll`), hai chùm đèn lồng (`Lantern`), cành đào/mai (`DaoTree`/`MaiTree`) ở hai góc trên + cánh hoa rơi, khói hương SVG + 2 chân nến dưới khay.
   - Vào section (GSAP ScrollTrigger once): khung mở `clip-path circle`, câu đối trượt vào, đèn lồng rơi xuống, hotspot stagger 120ms. Parallax chuột: ảnh ±8px, hoa/đèn ±20px. Reduced motion: chỉ fade, tắt parallax/khói/đung đưa.
   - Mobile (<768px): ảnh full-width, câu đối ngang 1 dòng dưới tiêu đề, 1 cặp đèn nhỏ, chạm hotspot → bottom sheet; 3 thẻ xếp dọc.
   - Khối 3 thẻ nền kem viền nhũ: Ý nghĩa (5 chấm ngũ hành), Miền Bắc, Miền Nam (+ dòng "tránh chuối"), mỗi thẻ có icon SVG từ `fruitIcons.js`.
4. Gỡ phần cũ: `three/Mam.jsx` + chỗ gọi trong `Scene.jsx`; `mamRegion/mamPlaced/placeFruit/setMamRegion/clearMam` trong store + test; `renderMamImage` trong `share.js` + test; keyframes `mam-card`.
5. Kiểm: `npm test`, `npm run build`, grep dist. Không mở trình duyệt trong task này.

## Task 2 (nghiệm thu)

Chụp Playwright 1440 và 390 (+ reduce), trạng thái hover 1 hotspot (1440) và bottom sheet (390) → `docs/screenshots/mam-ngu-qua-*.png`. Soát: hotspot đúng quả, không vùng trống lớn, dấu tiếng Việt đúng.
