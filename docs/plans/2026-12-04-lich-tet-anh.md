# Ảnh cho 8 mốc "Tết có lịch, vui có hẹn"

Mục tiêu: mỗi thẻ mốc ở section `lich-tet` có một ảnh Pexels 4:5 (thay icon SVG). Mốc 1 giữ cá chép (3D qua lỗ khoét, SVG khi không có WebGL) đè ở góc trên phải ảnh.

## Bảng ảnh

| id mốc | Pexels ID | Tác giả | Crop (focus) | object-position |
|---|---|---|---|---|
| ong-tao | 39270897 | Felix Schickel | dọc, giữa | 50% 50% |
| tat-nien | 36126352 | Nguyen Truong Khang | ngang, focusX 0.5 | 50% 60% |
| giao-thua | 30640610 | Nguyen Giang | dọc, giữa | 50% 50% |
| mung-1 | 28119908 | Hoach Le Dinh | ngang, focusX 0.6 (ông và cháu) | 50% 70% |
| mung-2 | 29325208 | Võ Văn Tiến | dọc, focusY 0.4 (giữ hai khuôn mặt) | 50% 15% |
| mung-3 | 15444448 | Serg Alesenko | dọc, giữa | 50% 70% |
| than-tai | 38765162 | Phạm Bùi | ngang, focusX 0.55 (nhẫn vàng) | 50% 50% |
| ram-thang-gieng | 20467168 | HONG SON | dọc, giữa | 50% 65% |

Không trùng ảnh gallery "Tết trong từng khoảnh khắc" (có test).

## Bước

1. `src/data/lichTet.js`: thêm `photo: { pexelsId, alt, author, authorUrl, pexelsUrl, crop: { aspect: '4/5', focusX?, focusY? }, position }` cho 8 mốc; sửa `custom` mốc 1 theo câu mới.
2. `scripts/gallery-images.mjs`: thêm tham số thứ 2 `lich` → đọc `LICH_TET`, file `public/gallery/lich-{id}-{w}.{avif,webp}`, ghi `src/data/lich-images.json`. Chạy với ảnh gốc ở scratchpad (`{id}.jpg`).
3. `src/sections/LunarCalendar.jsx`: ảnh `<picture>` (srcset avif/webp, LQIP nền, lazy, width/height) ở đầu thẻ, 4:5 trên mobile; desktop ghim cao `min(20rem,36svh)` + `object-position`. Dòng ghi "Ảnh: tác giả / Pexels" có link. Mốc 1: ô cá chép đặt tuyệt đối góc trên phải (trùng tâm lỗ khoét cũ).
4. `src/data/lichTet.test.js`: mỗi mốc có ảnh, alt, credit, đủ file avif/webp + lqip; không trùng ID Pexels với gallery.
5. Kiểm: `npm test`, `npm run build`, grep dist. Không mở trình duyệt.
