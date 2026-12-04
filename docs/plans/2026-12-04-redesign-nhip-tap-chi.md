# Lộc Đinh Mùi — Làm lại giao diện "nhịp tạp chí" — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Biến trang từ "đỏ từ đầu đến cuối, chữ căn giữa, một bao lì xì" thành trang nhiều nhịp: mỗi section một màu nền, một bố cục, nhiều vật thể phụ vẽ bằng code, nội dung vui và ngắn.

**Architecture:** Giữ một `<Canvas>` cố định phía sau và bao lì xì bay theo timeline cuộn. Vật thể phụ (cành mai, đèn lồng, dê…) gắn vào vị trí của một phần tử DOM bằng hàm đổi toạ độ màn hình → thế giới, đọc mỗi khung hình trong `useFrame`, vẫn một scene và một lần render. Hiệu ứng 2D (pháo hoa, pháo giấy) là `<canvas>` 2D riêng trong section, chỉ chạy khi section đang hiện. Nền trang không còn đổi theo mẫu bao: chỉ section "Chọn mẫu bao" đổi màu, và vệt mực bị cắt trong khung của section đó.

**Tech Stack:** giữ nguyên (Vite, React 19, Tailwind v4, R3F 9, drei 10, GSAP + ScrollTrigger, Lenis, Zustand, Vitest). Font: thay Playfair Display bằng `@fontsource-variable/bricolage-grotesque` (tiêu đề), thêm `@fontsource/jetbrains-mono` (nhãn mono), `@fontsource/dancing-script` (chữ thư pháp trên bao); giữ Be Vietnam Pro (đoạn văn). Cả 4 font đã kiểm tra có file subset vietnamese.

**Spec:** yêu cầu làm lại do người dùng dán ngày 4/12/2026 (mục 1–7); spec gốc `Kế hoạch triển khai landing page 3D Tết 2027.docx` vẫn áp dụng ở những điểm không mâu thuẫn.

## Global Constraints

- Không ảnh có bản quyền, không asset tải ngoài: mọi hình vẽ bằng SVG, Canvas 2D hoặc geometry.
- Chuyển động mỗi khung hình qua `useFrame`/ref/rAF, không qua `useState`.
- Mobile (< 768px): 1 cột, ít cánh hoa hơn, tắt con trỏ tùy biến.
- `prefers-reduced-motion`: tắt sunburst xoay, marquee, pháo hoa, pháo giấy, hoa rơi, lắc đèn lồng, tô màu chữ theo cuộn (hiện màu đầy đủ ngay).
- Màu chữ: đen `#1A1A1A` trên nền sáng, kem `#FFF4E0` trên nền tối; vàng nhũ `#E8B64C` chỉ dùng trên nền tối (đỏ, xanh đêm, xanh ngọc). Mọi cặp chữ/nền ≥ 4.5:1, chữ lớn (≥ 24px đậm) ≥ 3:1.
- Không có 2 section liền nhau trùng màu nền hoặc trùng kiểu bố cục.
- Không thêm comment vào code. Không commit khi chưa được đồng ý. Xong mỗi task: báo cáo, hỏi rồi mới làm tiếp.
- Kiểm tra bằng `npm test` + `npm run build`; trình duyệt chỉ dùng ở Task R6, vì người dùng yêu cầu chụp màn hình để nghiệm thu.

## Bảng section (thứ tự mới)

| #   | id              | Nền                                     | Chữ           | Bố cục                                                                                |
| --- | --------------- | --------------------------------------- | ------------- | ------------------------------------------------------------------------------------- |
| 00  | `hero`          | `#FFD23F` + sunburst cam nhạt xoay      | đen           | 2 cột: chữ + 2 nút trái, bao phải; "LỘC" khổng lồ phía sau; pill 4 mẫu ở đáy; marquee |
| 01  | `nam-dinh-mui`  | `#FFF4E0` + vân giấy (SVG feTurbulence) | đen           | 2 cột: đoạn văn lớn tô màu theo cuộn trái, bao + dê phải; hàng 3 con số               |
| 02  | `phong-tuc`     | `#C8102E`                               | kem, vàng nhũ | tiêu đề trái + lưới 2×2 thẻ phải; cành đào góc                                        |
| 03  | `chon-mau`      | theo mẫu (bảng dưới)                    | theo mẫu      | tên mẫu khổng lồ trái, bao phải, "01 / 04" góc phải                                   |
| 04  | `nhan-li-xi`    | `#0F1B3D` + pháo hoa nhẹ                | kem, vàng nhũ | card ở giữa, bao phía trên card                                                       |
| 05  | `hoi-dap` (mới) | `#FFE3EA`                               | đen           | tiêu đề trái, accordion phải                                                          |
| 06  | `dem-nguoc`     | `#7A0F14`                               | kem, vàng nhũ | giữ như hiện tại + 4 ô viền vàng; câu đối 2 bên khay                                  |

Mẫu bao (section 03, vệt mực, bao 3D):

| id            | Nền section           | Chữ       | Thân bao / nét        | Chữ thư pháp | Họa tiết      | Nhóm lời chúc |
| ------------- | --------------------- | --------- | --------------------- | ------------ | ------------- | ------------- |
| `do-phuc`     | `#8E1116`             | kem       | `#d11f1f` / `#f6c552` | Phúc         | mây cát tường | gia đình      |
| `vang-mai`    | `#F2B320`             | đen       | `#f7c331` / `#9e1018` | Lộc          | hoa mai       | công việc     |
| `hong-dao`    | `#F7C6CF`             | `#5a0f24` | `#e94f7a` / `#fff0f3` | An           | hoa đào       | tình yêu      |
| `de-dinh-mui` | `#0D5F58` (xanh ngọc) | kem       | `#18a497` / `#fff3e0` | Vui          | dê            | học hành      |

Nền 03 khi là Đỏ Phúc (`#8E1116`) khác hẳn nền 02 (`#C8102E`), nên không vi phạm luật "liền nhau trùng màu".

Thang chấm và "Hợp với":

| Mẫu         | May mắn | Truyền thống | Dễ thương | Hợp với                       |
| ----------- | ------- | ------------ | --------- | ----------------------------- |
| Đỏ Phúc     | 5       | 5            | 2         | ông bà, bố mẹ, họ hàng        |
| Vàng Mai    | 5       | 4            | 3         | sếp, đồng nghiệp, khách quen  |
| Hồng Đào    | 4       | 3            | 5         | người yêu, crush, bạn thân    |
| Dê Đinh Mùi | 4       | 2            | 5         | em nhỏ, học trò, bạn cùng lớp |

## Review Focus

1. Đổi mẫu từ pill ở Hero khi section 03 không hiện → không có vệt mực tràn lên Hero; nền 03 đổi lặng lẽ. (R3: test `inkRect`)
2. Rê chuột nhanh qua 4 thẻ phong tục rồi rời đi → bao về lại tư thế timeline, không kẹt ở thẻ cuối. (R3: test `hoverOffset`)
3. Tab ẩn hoặc section pháo hoa ra khỏi màn hình → pháo hoa dừng hẳn, không tốn CPU. (R5: IntersectionObserver + test `stepParticles` không sinh hạt khi `running=false`)
4. Lấy lời chúc khác liên tục → không lặp lại lời chúc vừa hiện, luôn thuộc nhóm của mẫu đang chọn. (R1: test `pickWish`)
5. Đèn lồng bị "đẩy" mạnh (cuộn rất nhanh) → góc lắc bị chặn, tắt dần, không quay vòng. (R4: test `stepPendulum`)

---

### Task R1: Nền móng — font, màu section, menu, con trỏ, dữ liệu mẫu và lời chúc

**Files:** Modify `src/main.jsx`, `src/index.css`, `src/themes.js`, `src/App.jsx`, `src/three/poses.js`; Create `src/components/Nav.jsx`, `src/components/Cursor.jsx`, `src/components/Wave.jsx`, `src/components/SectionLabel.jsx`, `src/sections/Faq.jsx`, `src/sections.js`; Test `src/themes.test.js`, `src/sections.test.js`

**Interfaces:**

- `sections.js`: `export const SECTIONS = [{ id, label, bg, ink, layout }]` theo bảng trên (`layout` ∈ `'split-hero' | 'split-text' | 'grid' | 'showcase' | 'card' | 'accordion' | 'countdown'`) (03 có `bg: 'var(--pick-bg)'`); `adjacentConflicts(list): string[]` trả về cặp id liền nhau trùng `bg` hoặc trùng `layout`.
- `themes.js`: mỗi theme thêm `upper` ("ĐỎ PHÚC"…), `word` ("Phúc"…), `meaning` (1–2 câu), `scores: { luck, tradition, cute }`, `suits`, `wishGroup`, `pickBg`, `pickInk`. `wishes: Array<{ group, text, value }>` gồm đúng 20 mục, 5 mục mỗi nhóm `'gia-dinh' | 'cong-viec' | 'tinh-yeu' | 'hoc-hanh'`. `pickWish(group, rng = Math.random, exceptText?)`.
- CSS vars: `--pick-bg`, `--pick-ink` (đổi theo mẫu); bỏ `--bg/--ink` toàn trang. Tailwind `@theme`: `font-display` Bricolage, `font-mono` JetBrains Mono, màu `mai #FFD23F`, `giay #FFF4E0`, `son #C8102E`, `dem #0F1B3D`, `dao-nhat #FFE3EA`, `do-dam #7A0F14`, `nhu #E8B64C`, `muc #1A1A1A`.
- `<Wave color />`: SVG lượn sóng cao 48–80px đặt ở đáy section, tô màu section sau.
- `<SectionLabel index label />`: nhãn mono "01 / NĂM ĐINH MÙI".
- `<Nav />`: fixed, bo tròn, viền đen 2px, nền kem; link 4 section + nút "Nhận lì xì" `box-shadow: 4px 4px 0 #1A1A1A`; đổi màu theo section đang hiện (IntersectionObserver đặt `data-tone` = `light|dark`).
- `<Cursor />`: chấm vàng 12px, nội suy bằng rAF, phóng to ×3 khi hover `a, button, summary, [role=button]`; chỉ bật khi `(pointer: fine)` và không reduced-motion; ẩn con trỏ gốc trừ ô nhập.

- [ ] Test trước: `themes.test.js` — 20 lời chúc, 5 mỗi nhóm, không trùng; `pickWish('tinh-yeu', () => 0)` thuộc nhóm tình yêu; `pickWish(g, () => 0, wishes của g[0].text)` khác `g[0]`; mọi theme `contrastRatio(pickInk, pickBg) >= 4.5`. `sections.test.js` — `adjacentConflicts(SECTIONS)` rỗng (thay `var(--pick-bg)` bằng từng `pickBg` của 4 mẫu); mọi cặp chữ/nền tĩnh ≥ 4.5; `adjacentConflicts` trả lỗi cho danh sách giả có 2 nền trùng liền nhau.
- [ ] Chạy → FAIL; viết code → PASS.
- [ ] Font, CSS tokens, Nav, Cursor, Wave, SectionLabel, Faq (khung), thứ tự section mới trong App; `SECTION_IDS` trong poses thêm `hoi-dap` trước `dem-nguoc` (pose tạm: bao sang phải, nhỏ).
- [ ] `npm test`, `npm run build` qua.

### Task R2: Bố cục và nội dung từng section

**Files:** Modify 6 file `src/sections/*.jsx` + `Faq.jsx`; Create `src/components/icons.jsx` (4 icon SVG), `src/components/Marquee.jsx`, `src/components/ScrollColorText.jsx`

**Interfaces:**

- `<ScrollColorText text />`: tách từ thành `<span>`, ScrollTrigger scrub đổi `color` từng từ từ 20% → 100% độ đậm; reduced-motion: màu đầy đủ. Đoạn văn vẫn là một `<p>` đọc được bằng trình đọc màn hình.
- `<Marquee items />`: dải mono chạy ngang bằng CSS keyframes, bản lặp `aria-hidden`.

Nội dung cố định theo spec:

- Hero: nhãn "XUÂN ĐINH MÙI / 2027"; tiêu đề "Tết này trao lộc,
  Mở trọn niềm vui."; mô tả 2 câu; 2 nút "Nhận lì xì" (→ #nhan-li-xi, bóng đổ cứng) và "Xem các mẫu bao" (→ #chon-mau, viền); pill 4 mẫu ở đáy gọi `setTheme`; marquee "BÁNH CHƯNG · MAI VÀNG · PHÁO GIẤY · LÌ XÌ · XÔNG ĐẤT ·"; sunburst `repeating-conic-gradient` xoay 60s.
- Năm Đinh Mùi: 3–4 câu về con Dê (hiền hòa, sung túc) trong `ScrollColorText`; hàng số "6/2/2027 · mùng 1", "354 ngày · năm âm lịch", "12 · con giáp thứ 8".
- Phong tục: thẻ Lì xì, Chúc Tết, Xông đất, Mâm ngũ quả; mỗi thẻ icon SVG + 1 câu giải thích + "Mẹo vui: …" (Xông đất: "chọn người vui tính, không cần hợp tuổi tuyệt đối"); hover/focus nghiêng `rotate(-2deg) translateY(-4px)`; mỗi thẻ có `data-anchor="custom-<i>"` cho R3.
- Chọn mẫu: `theme.upper` khổng lồ, `meaning`, 3 thang chấm (●/○, có `aria-label` "May mắn 5 trên 5"), "Hợp với: …", "01 / 04", nút trước/sau + 4 chấm chọn.
- Nhận lì xì: card giữa; nút "Tải ảnh", "Lấy lời chúc khác" (gọi `pickWish(group, rng, current.text)`), "Chia sẻ" khi hỗ trợ, link "Lì xì người khác".
- Hỏi đáp: `<details>/<summary>` 3 câu: "Lì xì bao nhiêu là đủ?", "Mở lì xì trước mặt người cho có bất lịch sự không?", "Bao đỏ hay vàng?".
- Đếm ngược: 4 ô thẻ viền vàng nhũ.

- [ ] Viết từng section; mỗi section có `<SectionLabel>` và `<Wave>`.
- [ ] `npm test`, `npm run build`; grep `dist` có đủ 7 tiêu đề và 3 câu hỏi.

### Task R3: Bao lì xì — họa tiết mới, tem xoay, tư thế mới, bay tới thẻ, vệt mực trong khung

**Files:** Modify `src/three/patterns.js`, `Envelope.jsx`, `poses.js`, `useScrollTimeline.js`, `InkTransition.jsx`; Create `src/three/anchor.js`, `src/three/Sticker.jsx`; Test `anchor.test.js`, `poses.test.js`, `patterns.test.js`

**Interfaces:**

- `anchor.js`: `screenToWorld({ x, y }, viewport: { width, height }, camera: { fov, z }, depth = 0): [x, y]` (x, y là px tính từ góc trên trái); `inkRect(rect, viewportHeight): { top, bottom } | null` — trả về toạ độ uv (0..1, gốc dưới) của section, `null` khi section hiện < 50%; `hoverOffset(current: [x,y], target: [x,y] | null, delta): [x,y]` — damp về `target - base` hoặc về `[0,0]` khi `target = null`.
- Họa tiết: `phuc` thay sóng nước bằng mây cát tường; mỗi mẫu vẽ `theme.word` bằng Dancing Script 700 ở vòng tròn giữa.
- `<Sticker />`: tròn, chữ "ĐINH MÙI · 2027 · AN KHANG" chạy vòng, xoay quanh trục z, con của group ngoài của bao; scale theo giá trị `sticker` trong pose (1 ở hero và chọn mẫu, 0 nơi khác).
- Pose mới (desktop): hero `[1.35, -0.1, 0]`; năm `[1.6, 0.35, 0]` lộn nghiêng; phong tục `[-1.9, -0.7, 0]` nhỏ; chọn mẫu `[1.4, 0, 0.4]`; nhận lì xì `[0, 0.95, 0]` scale 0.7; hỏi đáp `[2.2, 0, -0.5]` nhỏ; đếm ngược giữ nguyên. Mobile: bao ở nửa trên, x × 0.3.
- Hover thẻ phong tục → `envelopeState.hoverTarget = screenToWorld(tâm thẻ)`; rời → `null`; Envelope áp `hoverOffset` vào group trung gian giữa timeline và Float.
- `InkTransition`: chỉ chạy vệt mực khi `inkRect(rect của #chon-mau)` khác null; shader nhận `uRectTop/uRectBottom` và `discard` ngoài khung; ngoài ra đổi `--pick-bg` bằng CSS fade.

- [ ] Test trước: `screenToWorld` tâm màn hình → `[0,0]`; góc trên trái 1440×900, fov 35, z 6 → `[-3.027, 1.892]` (±0.01); `inkRect` section chiếm trọn màn hình → `{top:1,bottom:0}`, section hiện 30% → `null`; `hoverOffset` với `target=null` tiến dần về 0 và không vượt qua 0; pose có `sticker` đúng [1,0,0,1,0,0,0]; `drawPattern` mỗi mẫu gọi `fillText(theme.word)`.
- [ ] FAIL → code → PASS; `npm run build`.

### Task R4: Vật thể phụ 3D

**Files:** Create `src/three/BlossomBranch.jsx`, `Lantern.jsx`, `Coins.jsx`, `Couplets.jsx`, `Goat.jsx`, `src/three/physics.js`, `src/three/useAnchor.js`; Modify `Scene.jsx`, các section (thêm phần tử `data-anchor`); Test `physics.test.js`

**Interfaces:**

- `useAnchor(selector, depth)`: trả ref `group`; mỗi khung hình đặt `group.position` theo `screenToWorld` tâm phần tử; ẩn group khi phần tử ra khỏi màn hình.
- `stepPendulum({ angle, velocity }, dt, force, { stiffness = 18, damping = 2.2, maxAngle = 0.6 }) → { angle, velocity }`.
- `<BlossomBranch kind="mai"|"dao" />`: thân là TubeGeometry theo CatmullRomCurve3 (3–4 nhánh), 5–7 bông = instancedMesh cánh + nhụy (1 draw call mỗi loại). Mai ở góc trên trái Hero, đào ở góc dưới phải Phong tục.
- `<Lantern />` ×2 treo góc trên phải Hero: dây + thân (LatheGeometry) + tua; con lắc nhận lực từ tốc độ cuộn (Lenis velocity) và chuột lại gần.
- `<Coins count={5} />`: đồng xu lỗ vuông (ExtrudeGeometry tròn có lỗ vuông), vàng kim loại, bay quanh bao ở Hero.
- `<Couplets />`: 2 dải đỏ dọc chữ vàng "An Khang Thịnh Vượng" / "Vạn Sự Như Ý" (Canvas texture) hai bên khay ở Đếm ngược, lắc nhẹ bằng `stepPendulum`; ẩn trên mobile.
- `<Goat />`: dê đồ chơi từ sphere/capsule (thân kem, sừng xoắn torus, tai, má hồng, mắt đen); chớp mắt mỗi 2.5–5s (scale y mắt); đầu quay theo `state.pointer`, giới hạn ±0.5 rad, damp; neo ở cột phải section 01 dưới bao.

- [ ] Test trước `physics.test.js`: không lực → góc giảm dần về 0; lực rất lớn → |angle| ≤ maxAngle; dt = 0 → giữ nguyên.
- [ ] FAIL → code → PASS; thêm vật thể vào Scene; `npm run build`.

### Task R5: Hiệu ứng 2D, mobile, giảm chuyển động

**Files:** Create `src/lib/particles.js`, `src/components/Sky.jsx`; Modify `src/sections/LuckyMoney.jsx`, `src/three/Scene.jsx`, `src/three/Petals.jsx`; Test `src/lib/particles.test.js`

**Interfaces:**

- `particles.js`: `spawnFirework(x, y, rng, count = 40)`, `spawnConfetti(x, y, rng, count = 80)`, `stepParticles(list, dt, gravity) → list` (bỏ hạt hết `life`).
- `<Sky running confetti />`: canvas 2D phủ section 04, pháo hoa 1 quả / 1.4s khi `running`; `confetti` (số đếm tăng dần) bắn pháo giấy từ tâm card; IntersectionObserver đặt `running`; reduced-motion: không vẽ gì.
- Hoa rơi: 120 desktop / 40 mobile (giảm từ 220/80 vì đã thêm nhiều vật thể).

- [ ] Test trước: `stepParticles` giảm `life`, bỏ hạt hết `life`, áp trọng lực vào `vy`; `spawnFirework` sinh đúng `count` hạt quanh (x, y).
- [ ] FAIL → code → PASS; bố cục mobile 1 cột cho mọi section; `npm run build`.

### Task R6: Nghiệm thu

- [ ] Cài Playwright vào thư mục tạm (hỏi người dùng trước, vì cần tải Chromium khoảng 150MB), chạy `vite preview`, chụp từng section ở 1440×900 và 390×844, lưu vào `docs/screenshots/`.
- [ ] Script đọc `getComputedStyle(section).backgroundColor` của 7 section trên trang thật → `adjacentConflicts` rỗng.
- [ ] Kiểm tra dấu tiếng Việt: `document.fonts.check('700 16px "Bricolage Grotesque Variable"', 'ỘỨẶỸ')` cho cả 4 font; xem ảnh chụp.
- [ ] FPS: đo `requestAnimationFrame` trong 5s khi cuộn tự động ở desktop, báo con số (headless không có GPU thật nên chỉ để tham khảo; người dùng tự xác nhận trên máy thật).
- [ ] Báo cáo + danh sách việc còn lại (Task 6 cũ: lazy-load 3D, OG, banner in-app, deploy).

## Rủi ro

- **Hiệu năng mobile:** thêm khoảng 10 vật thể và 2 canvas 2D, nên mục tiêu Lighthouse ≥ 80 khó đạt hơn. Bù lại bằng: giảm hoa rơi, ẩn câu đối và đèn lồng trên mobile, dừng hiệu ứng khi ngoài màn hình, và lazy-load 3D ở Task 6.
- **Dung lượng:** thêm 3 font (mỗi font chỉ tải đúng subset cần nhờ `unicode-range`).
