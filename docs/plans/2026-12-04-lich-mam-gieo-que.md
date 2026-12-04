# Lịch Tết · Bày mâm ngũ quả · Gieo quẻ — Kế hoạch

> Thực hiện: superpowers:executing-plans (tự làm). Mỗi task xong → báo cáo, chờ duyệt rồi mới sang task kế. Không commit khi chưa được đồng ý. Không thêm comment vào code.

**Mục tiêu:** Thêm 3 section mới, giữ phong cách hiện tại (nhãn mono `0X / …`, tiêu đề display, mỗi section một màu nền, nối bằng `Wave`).

**Spec:** brief "Thêm 3 section mới vào landing page Lộc Đinh Mùi…" (mục A, B, C, Chung, Nghiệm thu), dán trong hội thoại ngày 2026-12-04.

**Kiến trúc (dùng lại cái đã có):**
- Section mới dùng `Section` → nhãn tự đánh số theo vị trí trong `SECTIONS`, nên "cập nhật nhãn toàn bộ" chỉ cần chèn đúng chỗ trong `src/sections.js`. Không có nhãn số viết cứng nào trong `src/` (đã grep).
- Mọi vật 3D (cá chép, mâm + quả, ống xăm) nằm trong Canvas chính `Scene.jsx`, bám vị trí DOM bằng `useAnchor('<tên>')` như `GalleryBanh`. Không tạo WebGL context mới.
- Trạng thái dùng chung giữa HTML và 3D (quả đã bày, miền, lượt lắc ống) thêm vào `useStore` (zustand, đã có).
- Ghim cuộn ngang của Lịch Tết làm theo mẫu `Moments.jsx` (`gsap.matchMedia`, `PIN_QUERY`, `lg:motion-safe:` cho bản tĩnh).
- Ảnh tải về (quẻ, mâm) vẽ bằng canvas 2D 1080×1350 trong `src/lib/share.js`, dùng lại `wrapLines`, `loadFonts`, cách tải file như `LuckyMoney.jsx`.
- Pháo giấy khi bày đủ mâm: dùng lại `Sky` (`burst` + `originRef`).
- Thư pháp: dùng font `Dancing Script` đã cài (có tiếng Việt). Không thêm dependency.

**Thứ tự section mới (nhãn tự động):**

| # | id | nhãn | nền / chữ | layout |
|---|----|------|-----------|--------|
| 00 | hero | XUÂN ĐINH MÙI | theo mẫu | split-hero |
| 01 | nam-dinh-mui | NĂM ĐINH MÙI | #fff4e0 / #1a1a1a | split-text |
| **02** | **lich-tet** | **LỊCH TẾT ĐINH MÙI** | **#3f7a4c (xanh lá dong, làm sáng theo góp ý) / #fff4e0** | **timeline** |
| 03 | phong-tuc | PHONG TỤC | #c8102e / #fff4e0 | grid |
| 04 | khoanh-khac | TẾT TRONG TỪNG KHOẢNH KHẮC | #fff4e0 / #1a1a1a | gallery |
| **05** | **mam-ngu-qua** | **BÀY MÂM NGŨ QUẢ** | **#ffd23f (mai) / #1a1a1a** | **tray** |
| 06 | chon-mau | CHỌN MẪU BAO | theo mẫu | showcase |
| 07 | nhan-li-xi | NHẬN LÌ XÌ | #0f1b3d / #fff4e0 | card |
| **08** | **gieo-que** | **GIEO QUẺ ĐẦU NĂM** | **#3b2314 (gỗ trầm) / #fff4e0** | **oracle** |
| 09 | hoi-dap | HỎI ĐÁP | #ffe3ea / #1a1a1a | accordion |
| 10 | dem-nguoc | ĐẾM NGƯỢC | #7a0f14 / #fff4e0 | countdown |

Màu đã soát: không trùng màu với section kề bên ở cả 4 mẫu bao (`pickBg`: #8f0e19, #fff6d6, #fce4e8, #ddf2ee), chữ đạt AA. Test `sections.test.js` sẽ bắt lỗi nếu sai.

## Ràng buộc chung
- Mọi nút/vùng chạm ≥ 44px (`min-h-11 min-w-11`). Dùng tốt ở 390px bằng ngón tay.
- `prefers-reduced-motion`: tắt bay/rung/lắc/rơi; chức năng giữ nguyên (thẻ quẻ hiện ngay, quả hiện ngay trên mâm, timeline thành danh sách tĩnh, cá chép đứng yên).
- Máy không có WebGL (`FallbackEnvelope`): mâm hiện quả bằng icon SVG trong vòng tròn, ống xăm là SVG. Chức năng không mất.
- Nội dung tiếng Việt viết dạng NFC; test kiểm `s === s.normalize('NFC')` cho dữ liệu mới.
- Bao lì xì 3D: mỗi section mới cần 1 pose. Cả 3 pose đều "đỗ" bao nhỏ ở góc, không che nội dung; Lịch Tết có `hold: true` (giống gallery, vì ghim dài).

## Quyết định của người dùng
- Tự cuộn tới mốc sắp tới: phương án A — chỉ một lần, lần đầu vào section, và chỉ khi mốc sắp tới không phải mốc đầu. Luôn có nút "Tới hôm nay".
- Bỏ tiếng "ting" khi gieo quẻ (chỉ giữ rung nhẹ).

## Điểm cần soát kỹ (Review Focus)
1. **Thêm 3 section làm lệch bao lì xì 3D.** `SECTION_IDS`, mảng `desktop`, `mobileY` và các test dạng `[0,0,1,…]` phải cập nhật cùng lúc. Kiểm bằng ảnh chụp tại `#phong-tuc` (bao mở nắp), `#chon-mau`, `#dem-nguoc` (khay kẹo hiện).
2. **Hai khối ghim liên tiếp** (Lịch Tết rồi Gallery, cách nhau Phong tục). Link `#chon-mau`, `#nhan-li-xi` phải nhảy đúng; resize qua 1024px phải gỡ ghim sạch.
3. **Ngày "HÔM NAY" theo giờ Việt Nam,** không theo giờ máy. Test với giờ UTC sát nửa đêm (17:00Z = 0h VN).
4. **Kéo thả quả:** thả ngoài mâm thì quả về khay; bấm (không kéo) cũng thêm được; bàn phím Enter/Space thêm được; không thêm trùng, tối đa 5.
5. **Quyền DeviceMotion trên iOS** chỉ xin được trong một cú chạm của người dùng. Bị từ chối thì vẫn bấm để gieo được.
6. **Ảnh PNG** đúng 1080×1350, chữ có dấu không bị vỡ font (đợi `document.fonts.load` trước khi vẽ).

---

### Task 1: Lịch Tết — dữ liệu, logic ngày, section, timeline

**Files:**
- Create: `src/data/lichTet.js`, `src/data/lichTet.test.js`, `src/lib/lichTet.js`, `src/lib/lichTet.test.js`, `src/sections/LunarCalendar.jsx`, `src/components/lich/LichIcons.jsx`
- Modify: `src/sections.js`, `src/sections.test.js`, `src/three/poses.js`, `src/three/poses.test.js`, `src/App.jsx`

**Interfaces:**
- `LICH_TET: Array<{ id, date: 'YYYY-MM-DD', solar: string, lunar: string, title: string, custom: string, art: 'ca-chep'|'mam-com'|'phao-hoa'|'nha-noi'|'nha-ngoai'|'thay'|'than-tai'|'ram' }>` — 8 mốc đúng spec (giao thừa: `date '2027-02-05'`, solar "5/2 → 0h 6/2"; Tất niên và Giao thừa cùng ngày nên hôm đó cả hai cùng sáng "HÔM NAY").
- `vnDateKey(nowMs): 'YYYY-MM-DD'` — `Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' })`.
- `upcomingIndex(items, key): number` — mốc đầu tiên có `date >= key`; hết mốc → `-1`.
- `todayPosition(items, key): number` — vị trí phân số để đặt chấm HÔM NAY: trước mốc đầu → `-0.5`, giữa mốc i và i+1 → `i + tỉ lệ ngày`, sau mốc cuối → `items.length - 0.5`.

- [ ] Bước 1: Test `lib/lichTet.test.js`: `vnDateKey(Date.UTC(2027,1,4,16,59))` → `'2027-02-04'`, `Date.UTC(2027,1,4,17,0)` → `'2027-02-05'`; `upcomingIndex` ở 2026-12-04 → 0, ở 2027-02-05 → 1, ở 2027-02-06 → 3, ở 2027-02-21 → -1; `todayPosition` 3 trường hợp. Test `data/lichTet.test.js`: 8 mốc, ngày tăng dần, chuỗi NFC, mỗi `custom` ≤ 25 từ. Chạy → FAIL.
- [ ] Bước 2: Viết `lib/lichTet.js`, `data/lichTet.js` (mỗi mốc 1 câu phong tục tự viết, giọng ấm). Chạy test → PASS.
- [ ] Bước 3: Đăng ký section `lich-tet` sau `nam-dinh-mui` trong `sections.js`; thêm pose index 2 (bao đỗ góc trên phải, `scale 0.35`, `hold: true`, mobile đỗ ngoài khung `x 1.4`) vào `poses.js` + `mobileY`; sửa `sections.test.js`, `poses.test.js` (danh sách id, mảng `open`, mảng `tray`). Chạy `npm test` → PASS.
- [ ] Bước 4: `LichIcons.jsx`: 8 icon SVG cùng kiểu `icons.jsx` (viewBox 64, nét 2.5). `mam-com` có 3 làn khói hương (CSS `@keyframes` bay lên, `motion-safe`), `phao-hoa` có 3 chùm nổ nhỏ (CSS scale/opacity lệch pha, `motion-safe`). `ca-chep` là ô trống `data-anchor="lich-ca-chep"` cho cá 3D (Task 2) + SVG cá chép làm bản dự phòng khi không có WebGL.
- [ ] Bước 5: `LunarCalendar.jsx`:
  - Tiêu đề display "Tết có lịch, vui có hẹn." (chốt khi viết, giữ ≤ 8 từ), 1 dòng mô tả.
  - Mỗi mốc là thẻ: ngày dương lớn (display), ngày âm (mono in hoa), tên, câu phong tục, icon. Mốc sắp tới có viền nhũ + nhãn "SẮP TỚI"; mốc đã qua mờ 60%.
  - Desktop (`PIN_QUERY` như Moments): ghim + cuộn ngang, đường kẻ ngang nối các mốc, chấm HÔM NAY đặt bằng `todayPosition`. Thanh tiến độ dưới đáy như gallery.
  - Mobile / reduced-motion: danh sách dọc, đường kẻ dọc bên trái, chấm HÔM NAY chèn giữa hai mốc.
  - Tự cuộn (phương án A): lần đầu section vào khung nhìn, nếu `upcomingIndex > 0` thì cuộn tới mốc đó một lần; nút "Tới hôm nay" (≥ 44px). Desktop: tính `scrollTop` bằng `scrollForIndex` của `lib/gallery.js`.
  - Thêm `<LunarCalendar />` vào `App.jsx` sau `<YearOfGoat />`.
- [ ] Bước 6: `npm test`, `npm run build` → PASS. Ghi ruling vào `progress.md`. Báo cáo.

### Task 2: Cá chép 3D cho mốc Ông Công ông Táo

**Files:** Create `src/three/Carp.jsx`. Modify `src/three/Scene.jsx`.

- [ ] Bước 1: `Carp.jsx` bằng geometry: thân `SphereGeometry` kéo dài (scale), đuôi 2 tam giác (`ShapeGeometry`) có `rotation.y` vẫy theo `sin`, vây lưng, mắt; màu vàng cam + đỏ, `meshStandardMaterial` có `metalness` nhẹ cho vảy ánh nhũ.
- [ ] Bước 2: Bám `useAnchor('lich-ca-chep')`. Vòng 4.5s: 0–2s bơi lên (lượn chữ S, đuôi vẫy nhanh) trong khung thẻ, 2–3.2s bay vút lên trời (tăng tốc, quay đầu lên, mờ dần), nghỉ 1.3s rồi lặp. Reduced motion: đứng yên tư thế nhảy.
- [ ] Bước 3: Gắn vào `Scene.jsx` (`<Carp mobile reducedMotion />`). `npm test`, `npm run build`. Báo cáo.

### Task 3: Bày mâm ngũ quả — dữ liệu, mâm 3D, khay, kéo/bấm

**Files:**
- Create: `src/data/mamNguQua.js`, `src/data/mamNguQua.test.js`, `src/components/mam/fruitIcons.js`, `src/three/Platter.jsx`, `src/three/Fruits.jsx`, `src/three/FruitTray.jsx`, `src/sections/FruitTray.jsx`
- Modify: `src/three/CandyTray.jsx` (tách phần đĩa + viền nhũ sang `Platter`), `src/three/Scene.jsx`, `src/store.js`, `src/store.test.js`, `src/sections.js`, `src/sections.test.js`, `src/three/poses.js`, `src/three/poses.test.js`, `src/App.jsx`

**Interfaces:**
- `MAM = { bac: Fruit[5], nam: Fruit[5] }`, `Fruit = { id, name, meaning }`. Bắc: chuối xanh, bưởi, quất, hồng đỏ, phật thủ. Nam: mãng cầu, sung, dừa, đu đủ, xoài. Thẻ ý nghĩa ví dụ "Bưởi: tròn đầy, sum vầy".
- `FRUIT_ICONS[id]`: chuỗi SVG; dùng làm `<img src={dataUri}>` ở khay và vẽ vào canvas ở Task 4.
- Store thêm: `mamRegion: 'bac'|'nam'`, `mamPlaced: string[]`, `setMamRegion(r)` (đổi miền thì xóa mâm), `placeFruit(id)` (bỏ qua nếu trùng, không thuộc miền hiện tại, hoặc đã đủ 5).
- `Platter` = đĩa trụ đỏ + viền torus nhũ của `CandyTray`, dùng chung cho cả hai.

- [ ] Bước 1: Test store (`placeFruit` trùng / sai miền / quá 5; `setMamRegion` xóa mâm) + test dữ liệu (mỗi miền 5 quả, id không trùng, chuỗi NFC, có icon cho mỗi id). Chạy → FAIL. Viết code → PASS.
- [ ] Bước 2: Tách `Platter` khỏi `CandyTray` (khay kẹo hiển thị y như cũ).
- [ ] Bước 3: `Fruits.jsx`: 10 mô hình đơn giản bằng geometry. Chuối = 5 đoạn `TorusGeometry` cung ngắn xanh; bưởi = cầu lớn vàng xanh; quất = chùm cầu nhỏ cam + lá; hồng = cầu dẹt đỏ cam + đài xanh; phật thủ = chùm "ngón" `CapsuleGeometry` vàng; mãng cầu = `IcosahedronGeometry` detail 1 `flatShading` xanh; sung = chùm cầu nhỏ xanh; dừa = cầu nâu xanh; đu đủ = cầu kéo dài cam xanh; xoài = cầu dẹt dài vàng.
- [ ] Bước 4: `three/FruitTray.jsx`: bám `useAnchor('mam-ngu-qua')`, nghiêng 0.45 rad để thấy mặt mâm, đặt quả theo `mamPlaced` vào 5 ô (1 giữa + 4 quanh, quả to ở giữa/sau). Quả mới rơi từ trên xuống, nảy nhẹ (`MathUtils.damp`). Reduced motion: hiện ngay. Gắn vào `Scene.jsx`.
- [ ] Bước 5: `sections/FruitTray.jsx` (id `mam-ngu-qua`, đặt sau `<Moments />`):
  - Tiêu đề + 1 dòng; công tắc "Miền Bắc / Miền Nam" (2 nút `aria-pressed`, ≥ 44px).
  - Bên trái (mobile: phía trên) là vùng mâm `data-anchor="mam-ngu-qua"`; bên cạnh (mobile: phía dưới) là khay 5 nút quả có icon + tên.
  - Bấm/Enter/Space nút → `placeFruit`. Chuột/bút: kéo nút (pointer capture, bóng quả bám con trỏ), thả trong vòng tròn của vùng mâm (so `getBoundingClientRect`, khoảng cách tới tâm ≤ bán kính) → `placeFruit`; thả ngoài → bóng bay về khay. Cảm ứng chỉ dùng bấm (không chặn cuộn trang).
  - Quả đã bày: nút trong khay mờ, `aria-disabled`. Mỗi quả vào mâm hiện thẻ nhỏ ý nghĩa (danh sách thẻ dưới mâm, `aria-live="polite"`).
  - Nút "Bày lại". Không có WebGL: vòng mâm vẽ bằng CSS, quả hiện bằng icon.
- [ ] Bước 6: Đăng ký `mam-ngu-qua` (sections.js + pose đỗ góc trên trái + tests). `npm test`, `npm run build`. Báo cáo.

### Task 4: Mâm đủ 5 quả — pháo giấy, câu chúc, tải ảnh

**Files:** Modify `src/sections/FruitTray.jsx`, `src/lib/share.js`, `src/lib/share.test.js`.

- [ ] Bước 1: Đủ 5 quả → `Sky` bắn pháo giấy từ tâm mâm (`burst` + `originRef`), hiện câu "Mâm đã đủ, năm mới đủ đầy!" (`role="status"`), nút "Tải ảnh mâm". Reduced motion: `Sky` đã tự tắt, chữ vẫn hiện.
- [ ] Bước 2: `renderMamImage({ region, placed })` trong `share.js`: nền mai, tiêu đề, mâm tròn đỏ viền nhũ nhìn từ trên, 5 icon quả vẽ từ `FRUIT_ICONS` (nạp qua `Image` từ data URI), 5 dòng ý nghĩa, chân "Lộc Đinh Mùi · Tết 2027". Trả về Blob PNG 1080×1350. Tên file `mam-ngu-qua-{bac|nam}.png`, tải như `LuckyMoney`.
- [ ] Bước 3: Test thuần trong `share.test.js` cho phần bố cục (`fruitSlots(n)` trả 5 vị trí trong vòng mâm). `npm test`, `npm run build`. Báo cáo.

### Task 5: Dữ liệu 24 quẻ

**Files:** Create `src/data/que.js`, `src/data/que.test.js`, `src/lib/que.js`, `src/lib/que.test.js`.

**Interfaces:**
- `TIERS = ['Đại Cát', 'Thượng Cát', 'Trung Cát', 'Tiểu Cát', 'Bình An']`
- `QUE: Array<{ id: 1..24, tier, name, verse: [string /*6 chữ*/, string /*8 chữ*/], advice: { congViec, tinhDuyen, sucKhoe }, lucky: string }>` — phân bổ 4/5/5/5/5.
- `drawQue(rng, lastId?)`: chọn ngẫu nhiên, không lặp lại quẻ vừa ra.

- [ ] Bước 1: Test: đúng 24 quẻ, id 1..24 không trùng; tier thuộc `TIERS`, mỗi bậc ≥ 4; câu thơ dòng 1 đúng 6 tiếng, dòng 2 đúng 8 tiếng (tách theo khoảng trắng, bỏ dấu câu); không chứa từ xấu (`hung`, `xấu`, `họa`, `tai ương`); mọi chuỗi NFC; `drawQue` không trả lại `lastId` (chạy 200 lần với rng cố định). Chạy → FAIL.
- [ ] Bước 2: Viết 24 quẻ: tên 2–4 chữ, câu lục bát tự viết (vần chữ 6 dòng 6 ↔ chữ 6 dòng 8), 3 lời khuyên vui ≤ 14 từ mỗi dòng, vật may mắn đời thường (vd "chiếc bút đỏ"). Tự soát vần và dấu từng quẻ. Chạy → PASS. Báo cáo bảng 24 quẻ để người dùng đọc duyệt.

### Task 6: Section Gieo quẻ — ống xăm 3D, gieo, thẻ quẻ

**Files:**
- Create: `src/three/QueTube.jsx`, `src/sections/Fortune.jsx`, `src/lib/shake.js`, `src/lib/shake.test.js`
- Modify: `src/store.js`, `src/store.test.js`, `src/three/Scene.jsx`, `src/sections.js`, `src/sections.test.js`, `src/three/poses.js`, `src/three/poses.test.js`, `src/App.jsx`, `src/index.css`

**Interfaces:**
- Store thêm: `queShake: number` (tăng mỗi lần gieo, 3D nghe để rung), `queId: number|null`, `shakeQue()`.
- `createShakeDetector({ threshold = 18, cooldownMs = 1500 })` → `(accel: {x,y,z}, nowMs) => boolean`.

- [ ] Bước 1: Test `shake.test.js` (dưới ngưỡng → false; vượt ngưỡng → true; vượt lại trong cooldown → false) + store (`shakeQue` tăng `queShake`, đặt `queId` khác lần trước). FAIL → viết → PASS.
- [ ] Bước 2: `QueTube.jsx`: ống tre = trụ hở màu tre + 2 vòng đốt + đáy; ~12 que xăm (hộp mảnh, đầu đỏ) cắm lệch. Bám `useAnchor('gieo-que-ong')`. Khi `queShake` đổi: lắc 0.9s (rotation.z dao động tắt dần), rồi 1 que trồi lên bật ra. Reduced motion: không lắc, que trồi lên ngay.
- [ ] Bước 3: `Fortune.jsx` (id `gieo-que`, sau `<LuckyMoney />`):
  - Tiêu đề + dòng hướng dẫn "Bấm vào ống, hoặc lắc điện thoại".
  - Vùng ống là `<button>` lớn (`aria-label="Gieo quẻ"`). Bấm → `shakeQue()`; thẻ quẻ hiện sau 1s (reduced motion: ngay).
  - Lắc: nếu có `DeviceMotionEvent`: iOS (`requestPermission` tồn tại) → hiện nút "Bật lắc để gieo", xin quyền khi bấm; máy khác → nghe `devicemotion` khi section trong khung nhìn (IntersectionObserver), dùng `createShakeDetector`.
  - Gieo xong: `navigator.vibrate?.(60)` (không chạy khi reduced motion). Không có tiếng "ting".
  - Thẻ quẻ: nền giấy dó (màu #f3e7cc + vân sợi bằng SVG `feTurbulence` như `.giay-noise`, mép xơ bằng `mask`), bậc quẻ (mono in hoa), tên quẻ + câu lục bát bằng `font-script`, 3 dòng Công việc / Tình duyên / Sức khỏe, "Vật may mắn", con dấu đỏ vuông "Lộc Đinh Mùi" xoay −8°. Thẻ có `role="status"` để trình đọc màn hình đọc kết quả.
  - Nút "Tải quẻ về" và "Gieo lại" (≥ 44px). Dòng nhỏ "Quẻ chỉ để vui đầu năm."
  - Không WebGL: SVG ống tre, rung bằng CSS.
- [ ] Bước 4: Đăng ký `gieo-que` (sections.js + pose đỗ góc + tests). `npm test`, `npm run build`. Báo cáo.

### Task 7: Ảnh quẻ PNG 1080×1350

**Files:** Modify `src/lib/share.js`, `src/sections/Fortune.jsx`.

- [ ] Bước 1: `renderQueImage(que)`: nền gỗ trầm, tờ giấy dó lớn giữa ảnh (vân sợi vẽ bằng nét ngẫu nhiên có seed cố định), bậc quẻ, tên + lục bát bằng Dancing Script (đợi `document.fonts.load`), 3 lời khuyên (`wrapLines`), vật may mắn, con dấu đỏ "Lộc Đinh Mùi", chân "Quẻ chỉ để vui đầu năm · Lộc Đinh Mùi". Tên file `que-{id}-{slug tên quẻ}.png` (dùng `slugify`).
- [ ] Bước 2: Nối nút "Tải quẻ về". `npm test`, `npm run build`. Báo cáo.

### Task 8: Nghiệm thu

- [ ] Soát dấu tiếng Việt: đọc lại toàn bộ chuỗi mới (data + JSX), grep ký tự tổ hợp rời (`\p{M}` sau `normalize('NFC')` vẫn còn → lỗi).
- [ ] Soát vùng chạm: script Playwright đo mọi `button, a, [role=button]` trong 3 section mới ở 390px, báo phần tử nào < 44×44.
- [ ] Playwright headless (cài ở scratchpad, Chromium có sẵn trong cache), `npm run build && npm run preview`:
  - Chụp từng section mới ở 1440×900 và 390×844 → `docs/screenshots/{lich-tet,mam-ngu-qua,gieo-que}-{1440,390}.png`; thêm Lịch Tết giữa ghim (1440) và mâm đủ 5 quả, thẻ quẻ đã mở.
  - Bày đủ 5 quả, bấm tải → lưu `docs/screenshots/mam-ngu-qua-download.png`; gieo quẻ, bấm tải → `docs/screenshots/que-download.png`. Kiểm kích thước 1080×1350.
  - Chụp lại 3 section ở chế độ `reducedMotion: 'reduce'` (390px).
  - Kiểm: 0 lỗi console, 0px tràn ngang, `#phong-tuc`/`#chon-mau`/`#dem-nguoc` bao lì xì đúng pose.
- [ ] `npm test`, `npm run build`. Ghi kết quả vào `progress.md`. Báo cáo.
