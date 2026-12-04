# Lộc Đinh Mùi — Landing page 3D Tết 2027 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Một trang landing 3D tĩnh, nhân vật chính là bao lì xì dựng bằng code, có đổi mẫu bằng mực loang và "nhận lì xì ảo" tạo ảnh PNG để chia sẻ lên Threads/Facebook.

**Architecture:** Một `<Canvas>` R3F cố định phía sau toàn trang; 6 section HTML (Tailwind) cuộn phía trên. Zustand giữ mẫu bao đang chọn và trạng thái mở bao, dùng chung cho HTML và 3D. GSAP ScrollTrigger điều khiển tư thế bao qua ref (không qua React state); Lenis làm cuộn mượt. Logic thuần (theme, lời chúc, đếm ngược, ảnh chia sẻ, nhận diện in-app browser) nằm trong file JS riêng có test Vitest.

**Tech Stack:** Node 26, Vite 8, React 19, Tailwind CSS v4 (`@tailwindcss/vite`), three 0.187, @react-three/fiber 9, @react-three/drei 10, zustand 5, gsap 3.15 + @gsap/react 2, lenis 1.3, @fontsource (Be Vietnam Pro, Playfair Display), Vitest 5.

**Spec:** `Kế hoạch triển khai landing page 3D Tết 2027.docx` (thư mục gốc dự án)

## Global Constraints

- Thương hiệu hư cấu "Lộc Đinh Mùi". Không dùng tên, logo, nhân vật của thương hiệu thật.
- Không file mô hình 3D: bao lì xì dựng bằng geometry, họa tiết vẽ bằng Canvas 2D → `CanvasTexture`.
- 4 mẫu bao theo thứ tự: Đỏ Phúc, Vàng Mai, Hồng Đào, Dê Đinh Mùi.
- Tên người dùng chỉ xử lý trên trình duyệt: không gửi mạng, không lưu localStorage/cookie.
- Chuyển động mỗi khung hình đi qua `useFrame`/ref, không qua `useState`.
- `prefers-reduced-motion`: bao đổi vị trí bằng mờ dần thay vì lộn nhào, tắt hoa rơi.
- Mobile: pixel ratio tối đa 1.5, ít cánh hoa hơn, ngừng render khi tab ẩn.
- Mọi chữ là HTML thật; nút dùng được bằng bàn phím; chữ trên nền đạt WCAG AA (≥ 4.5:1).
- Giao thừa = `2027-02-06T00:00:00+07:00`.
- Font tự host qua @fontsource (có subset vietnamese), `font-display: swap`.
- Không thêm comment vào code (quy tắc của người dùng).
- Không commit nếu người dùng chưa đồng ý. Lưu ý: git root hiện là `/Users/minhquan` → cần `git init` riêng trong `tet-2027/` trước khi commit.
- Kiểm tra bằng `npm test` + `npm run build` + đọc `dist/`; không tự mở trình duyệt.
- Mỗi task xong: báo cáo đã làm gì, hỏi người dùng trước khi sang task tiếp.

## Review Focus

1. Tên có dấu / tên rất dài / chỉ có khoảng trắng / emoji → ảnh chia sẻ không tràn chữ, tên rỗng bị chặn với thông báo. (Task 5: test `cleanName`, `wrapLines`)
2. Máy ở múi giờ khác UTC+7 → đếm ngược vẫn đúng mốc; sau giao thừa hiện trạng thái "Chúc mừng năm mới" thay vì số âm. (Task 5: test `getCountdown`)
3. Máy không có WebGL → trang không trắng, hiện bao vẽ bằng Canvas 2D, nội dung đọc được. (Task 2: test `hasWebGL` + fallback component)
4. Mở trong app Threads/Facebook/Instagram → có thanh "Mở bằng trình duyệt" + nút sao chép link. (Task 6: test `isInAppBrowser`)
5. Bấm liên tục khi đang chuyển mẫu / đang mở bao → không kẹt trạng thái, không chồng hiệu ứng. (Task 4, 5: store bỏ qua lệnh khi `transitioning`/`opening`)

---

## File Structure

```
tet-2027/
├─ index.html                 # meta, OG tags (Task 6), root
├─ vite.config.js             # react + tailwindcss, vitest config
├─ package.json
├─ public/og.png              # ảnh Open Graph 1200×630 (Task 6)
├─ src/
│  ├─ main.jsx
│  ├─ App.jsx                 # Canvas cố định + 6 section + Lenis
│  ├─ index.css               # @import "tailwindcss"; @theme tokens; CSS vars theo mẫu
│  ├─ store.js                # zustand
│  ├─ themes.js               # 4 mẫu + lời chúc + pickWish
│  ├─ lib/
│  │  ├─ contrast.js          # contrastRatio(hexA, hexB)
│  │  ├─ countdown.js         # getCountdown
│  │  ├─ share.js             # cleanName, wrapLines, renderShareImage
│  │  ├─ device.js            # hasWebGL, isMobile, isInAppBrowser
│  │  └─ *.test.js
│  ├─ three/
│  │  ├─ Scene.jsx
│  │  ├─ Envelope.jsx
│  │  ├─ patterns.js
│  │  ├─ Petals.jsx
│  │  ├─ InkTransition.jsx
│  │  └─ useScrollTimeline.js
│  ├─ components/
│  │  ├─ FallbackEnvelope.jsx # bao 2D khi không có WebGL
│  │  └─ InAppBanner.jsx
│  └─ sections/
│     ├─ Hero.jsx  YearOfGoat.jsx  Customs.jsx
│     ├─ PickDesign.jsx  LuckyMoney.jsx  Countdown.jsx
```

---

### Task 1: Khung dự án, mẫu bao, nội dung chữ

**Files:**
- Create: `package.json`, `vite.config.js`, `index.html`, `src/main.jsx`, `src/App.jsx`, `src/index.css`, `src/store.js`, `src/themes.js`, `src/lib/contrast.js`, 6 file `src/sections/*.jsx`
- Test: `src/themes.test.js`

**Interfaces:**
- Produces:
  - `themes: Array<{ id, name, region, bg, ink, accent, gold, petal, pattern }>` — `id` ∈ `'do-phuc' | 'vang-mai' | 'hong-dao' | 'de-dinh-mui'`, màu dạng `#rrggbb`.
  - `wishes: Array<{ text: string, value: string }>` — ≥ 20 mục; `value` là "mệnh giá" vui, ví dụ `"1 năm bình an"`.
  - `pickWish(rng = Math.random): { text, value }`
  - `contrastRatio(hexA: string, hexB: string): number` (công thức WCAG relative luminance)
  - `useStore` (zustand): `{ themeIndex: number, transitioning: boolean, inkOrigin: {x:number,y:number}, opened: boolean, opening: boolean, setTheme(i, origin?), nextTheme(origin?), finishTransition(), open(), close() }` — `setTheme`/`nextTheme` bỏ qua khi `transitioning`; `open` bỏ qua khi `opening || opened`.
  - CSS vars trên `<html>`: `--bg`, `--ink`, `--accent`, `--gold` cập nhật theo `themeIndex`; Tailwind `@theme` ánh xạ `bg-theme`, `text-theme`, `text-accent`, `text-gold`.

- [ ] **Step 1:** `npm init -y`, cài deps runtime (`react react-dom three @react-three/fiber @react-three/drei zustand gsap @gsap/react lenis @fontsource/be-vietnam-pro @fontsource/playfair-display`) và dev (`vite @vitejs/plugin-react tailwindcss @tailwindcss/vite vitest`). Scripts: `dev`, `build`, `preview`, `test: vitest run`. `"type": "module"`.
- [ ] **Step 2: Viết test thất bại** `src/themes.test.js`:
  - `themes.map(t => t.id)` bằng `['do-phuc','vang-mai','hong-dao','de-dinh-mui']`
  - mỗi theme: `contrastRatio(t.ink, t.bg) >= 4.5`
  - `contrastRatio('#000000', '#ffffff')` ≈ 21 (toBeCloseTo 1 chữ số)
  - `wishes.length >= 20`, mọi `text`, `value` khác rỗng, không trùng `text`
  - `pickWish(() => 0)` bằng `wishes[0]`; `pickWish(() => 0.9999)` bằng `wishes.at(-1)`
- [ ] **Step 3:** `npm test` → FAIL (module chưa có).
- [ ] **Step 4:** Viết `themes.js`, `contrast.js`. Màu gợi ý (điều chỉnh tới khi qua test contrast):
  - Đỏ Phúc: bg `#8E1116`, ink `#FFF4E0`, accent `#F4C25B`
  - Vàng Mai: bg `#F2B320`, ink `#3A1600`, accent `#B3141B`
  - Hồng Đào: bg `#F7C6CF`, ink `#5A0F24`, accent `#D6336C`
  - Dê Đinh Mùi: bg `#F3E6CF`, ink `#5E1A10`, accent `#E0662E`
  - Lời chúc: tiếng Việt chuẩn chính tả, ngắn (≤ 90 ký tự), mệnh giá dạng "1 năm …"/"12 tháng …"/"365 ngày …".
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6:** `store.js`, `index.css` (import fontsource 400/700 cho Be Vietnam Pro, 700/900 cho Playfair Display; `@theme` font + màu qua CSS vars), `App.jsx` render 6 section với chữ thật theo kịch bản trong spec (Hero "LỘC 2027" + nút "Nhận lì xì" là `<a href="#nhan-li-xi">`; Năm Đinh Mùi kèm mốc 30/1, 5/2, 6/2/2027; 3 thẻ Lì xì / Chúc Tết / Xông đất; PickDesign có 4 nút tròn `aria-label` = tên mẫu, `aria-pressed`; LuckyMoney và Countdown để khung). Mỗi section `min-h-svh`, có `id`.
- [ ] **Step 7:** `npm run build` → thành công; `grep -c "LỘC 2027" dist/assets/*.js` ≥ 1.

### Task 2: Scene 3D & họa tiết bao

**Files:**
- Create: `src/three/Scene.jsx`, `src/three/Envelope.jsx`, `src/three/patterns.js`, `src/lib/device.js`, `src/components/FallbackEnvelope.jsx`
- Modify: `src/App.jsx`
- Test: `src/lib/device.test.js`

**Interfaces:**
- Consumes: `themes`, `useStore`
- Produces:
  - `drawPattern(ctx: CanvasRenderingContext2D, theme, w: number, h: number): void` — 4 nhánh theo `theme.pattern` (`'phuc'` chữ Phúc + viền vàng; `'mai'` hoa mai 5 cánh; `'dao'` hoa đào + cành; `'de'` linh vật dê nét đơn giản bằng path). Chữ "Lộc Đinh Mùi 2027" nhỏ ở đáy.
  - `createEnvelopeTexture(theme): THREE.CanvasTexture` — canvas 512×1024, `colorSpace = SRGBColorSpace`.
  - `<Envelope ref />` — `forwardRef` tới `group` gốc (Task 3 điều khiển); thân hộp mỏng tỉ lệ 1 : 2 : 0.04, nắp tam giác bản lề ở mép trên, xoay nắp theo `useStore.getState().opened` nội suy trong `useFrame` (0 → π·0.9). Đổi `themeIndex` → vẽ lại texture, `needsUpdate = true`.
  - `hasWebGL(doc = document): boolean`, `isMobile(win = window): boolean` (`matchMedia('(pointer: coarse)')` hoặc width < 768)
  - `<FallbackEnvelope />` — `<canvas>` 2D dùng `drawPattern`, `role="img"` + `aria-label`.

- [ ] **Step 1: Test thất bại** `device.test.js`: `hasWebGL` với doc giả trả `getContext → null` là `false`, trả object là `true`; `getContext` ném lỗi → `false`. `isMobile` với win giả `matchMedia → {matches:true}` là `true`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Viết `device.js` → `npm test` PASS.
- [ ] **Step 4:** `patterns.js`, `Envelope.jsx`, `Scene.jsx` (ambient + directional + drei `Environment preset="apartment"`, `Float` nhẹ quanh bao). `App.jsx`: `<Canvas className="fixed inset-0 -z-0" dpr={isMobile ? [1,1.5] : [1,2]} camera={{ position:[0,0,6], fov:35 }}>` khi `hasWebGL()`, ngược lại `<FallbackEnvelope />` cố định giữa màn hình.
- [ ] **Step 5:** `npm run build` thành công; không có cảnh báo lỗi import.

### Task 3: Cuộn & animation

**Files:**
- Create: `src/three/useScrollTimeline.js`
- Modify: `src/App.jsx`, `src/three/Scene.jsx`

**Interfaces:**
- Consumes: ref `group` của `<Envelope>`; `id` của 6 section.
- Produces: `useScrollTimeline(groupRef): void` — dùng `useGSAP` + `gsap.matchMedia()` với 2 điều kiện:
  - `(prefers-reduced-motion: no-preference)`: mỗi cặp section kề nhau là một ScrollTrigger `scrub: true`, tween `position`/`rotation` của group tới pose kế tiếp.
  - `(prefers-reduced-motion: reduce)`: tại mỗi section `onEnter/onEnterBack` → tween opacity material về 0, đặt pose mới, tween về 1 (0.4s), không xoay.
- Pose (desktop; mobile x nhân 0.4, y dời lên để chừa chỗ chữ):

| Section | position | rotation (rad) | opened |
|---|---|---|---|
| hero | [0, 0, 0] | [0, 0.3, 0] | false |
| year | [-1.6, 0, 0] | [π·2, 0.6, 0.2] | false |
| customs | [1.4, -0.2, 0] | [0, -0.4, 0] | true (thiệp trượt ra) |
| pick | [0, 0, 0.5] | [0, 0, 0] | false |
| lucky | [0, 0.4, 0] | [0, 0, 0] | theo store |
| countdown | [0, -1.1, 0] | [-0.5, 0, 0] | false |

- [ ] **Step 1:** Lenis: `<ReactLenis root options={{ autoRaf:false }}>` và nối `gsap.ticker.add(t => lenis.raf(t*1000))`, `lenis.on('scroll', ScrollTrigger.update)`, `gsap.ticker.lagSmoothing(0)` (đối chiếu docs Lenis bản 1.3 trước khi viết).
- [ ] **Step 2:** Tấm thiệp trong `Envelope` (plane trắng ngà có chữ chúc vẽ Canvas) trượt `y` theo giá trị nắp.
- [ ] **Step 3:** `useScrollTimeline` như trên; reduced-motion không gắn Lenis.
- [ ] **Step 4:** `npm run build` thành công; `grep -n "prefers-reduced-motion" src/three/useScrollTimeline.js` có cả 2 nhánh.

### Task 4: Đổi mẫu & hoa rơi

**Files:**
- Create: `src/three/InkTransition.jsx`, `src/three/Petals.jsx`
- Modify: `src/three/Envelope.jsx`, `src/three/Scene.jsx`, `src/sections/PickDesign.jsx`, `src/store.js`

**Interfaces:**
- Consumes: `useStore` (`themeIndex`, `transitioning`, `inkOrigin`, `nextTheme`, `setTheme`, `finishTransition`)
- Produces:
  - `<InkTransition />` — plane toàn màn hình phía sau bao (`renderOrder` thấp, `depthWrite:false`), drei `shaderMaterial` uniforms `{ uFrom: Color, uTo: Color, uOrigin: Vector2 (0..1), uProgress: 0..1, uAspect }`; fragment: bán kính loang = `uProgress * 1.6` + fbm noise ở mép. Tween `uProgress` 0→1 trong 1.1s, xong gọi `finishTransition()` và CSS vars đổi theo mẫu mới.
  - `<Petals count />` — drei `Instances`/`Instance`, hình cánh mai/đào (ShapeGeometry 5 điểm), màu `theme.petal`; `count` = 220 desktop, 80 mobile; không render khi reduced-motion.
  - Bấm bao (`onClick` trên mesh) → `nextTheme({x: e.uv/pointer chuẩn hóa 0..1})`. 4 nút tròn → `setTheme(i, tâm nút chuẩn hóa)`.
  - Fallback: nếu shader compile lỗi (`onBeforeCompile`/`gl.debug.onShaderError`) hoặc không WebGL → `document.documentElement` chuyển CSS vars với `transition: background-color .6s`.

- [ ] **Step 1: Test thất bại** `src/store.test.js`: `nextTheme()` từ index 3 → 0; gọi `nextTheme()` lần 2 khi `transitioning` không đổi index; sau `finishTransition()` gọi được tiếp; `setTheme(2)` đặt `themeIndex = 2`.
- [ ] **Step 2:** `npm test` → FAIL nếu store chưa đúng; sửa → PASS.
- [ ] **Step 3:** Viết `InkTransition`, `Petals`, nối click.
- [ ] **Step 4:** `npm run build` thành công.

### Task 5: Nhận lì xì ảo, đếm ngược, mobile

**Files:**
- Create: `src/lib/countdown.js`, `src/lib/share.js`
- Modify: `src/sections/LuckyMoney.jsx`, `src/sections/Countdown.jsx`, `src/three/Envelope.jsx`
- Test: `src/lib/countdown.test.js`, `src/lib/share.test.js`

**Interfaces:**
- Consumes: `useStore` (`open`, `close`, `opened`, `opening`, `themeIndex`), `themes`, `pickWish`, `drawPattern`
- Produces:
  - `TET_MS = Date.parse('2027-02-06T00:00:00+07:00')`
  - `getCountdown(nowMs: number, targetMs = TET_MS): { days, hours, minutes, seconds, done: boolean }`
  - `cleanName(raw: string): string` — trim, gộp khoảng trắng, `normalize('NFC')`, cắt tối đa 30 ký tự theo grapheme (`Intl.Segmenter`); rỗng → `''`.
  - `wrapLines(ctx: {measureText(s):{width}}, text: string, maxWidth: number, maxLines = 3): string[]` — ngắt theo từ, từ quá dài thì cắt theo ký tự, dòng cuối thừa thì thêm `…`.
  - `renderShareImage({ name, theme, wish }): Promise<Blob>` — canvas 1080×1350 (tỉ lệ 4:5 hợp Threads/Facebook), nền `theme.bg`, bao vẽ bằng `drawPattern`, "Lì xì cho {name}", lời chúc, mệnh giá, footer "Lộc Đinh Mùi · Tết 2027"; chờ `document.fonts.ready` trước khi vẽ; `canvas.toBlob(..., 'image/png')`.

- [ ] **Step 1: Test thất bại** `countdown.test.js`:
  - `getCountdown(Date.parse('2027-02-05T23:59:59+07:00'))` → `{days:0,hours:0,minutes:0,seconds:1,done:false}`
  - `getCountdown(Date.parse('2027-01-15T00:00:00+07:00'))` → `days: 22, hours: 0`
  - `getCountdown(TET_MS)` và `TET_MS + 5000` → `done: true`, mọi số = 0
- [ ] **Step 2: Test thất bại** `share.test.js` (ctx giả: `width = s.length * 10`):
  - `cleanName('   ')` → `''`; `cleanName('  Nguyễn   Văn  A ')` → `'Nguyễn Văn A'`
  - `cleanName('a'.repeat(50)).length` → `30`; `cleanName('Hoà')` bằng `'Hoà'.normalize('NFC')`
  - `wrapLines(ctx, 'một hai ba', 70)` → `['một hai', 'ba']`
  - `wrapLines(ctx, 'x'.repeat(100), 100, 2)` → 2 dòng, dòng cuối kết thúc bằng `'…'`, mọi dòng `width <= 100`
- [ ] **Step 3:** `npm test` → FAIL; viết `countdown.js`, `share.js` → PASS.
- [ ] **Step 4:** `LuckyMoney.jsx`: form `<label>` + `<input maxLength=60 autocomplete="off">`; submit → `cleanName`; rỗng → thông báo `aria-live="polite"` "Nhập tên người nhận nhé"; hợp lệ → `open()`: bao rung 0.6s (reduced-motion: bỏ rung) rồi mở nắp, hiện `pickWish()` + mệnh giá; nút "Tải ảnh lì xì" → `renderShareImage` → tải bằng `<a download="li-xi-{slug}.png">` + `URL.revokeObjectURL`; nút "Lì xì người khác" → `close()`. Có `navigator.share({files})` khi `navigator.canShare` hỗ trợ.
- [ ] **Step 5a:** `src/three/CandyTray.jsx`: khay mứt dựng bằng geometry (khay bát giác `CylinderGeometry(…, 8)` + vài ô ngăn + mứt là `Instances` hình cầu/hộp nhỏ nhiều màu), đặt dưới pose `countdown` để bao đáp xuống giữa khay; chỉ hiện khi đã cuộn tới section này.
- [ ] **Step 5:** `Countdown.jsx`: cập nhật mỗi giây bằng `setInterval` (chỉ component này re-render), `done` → "Chúc mừng năm mới Đinh Mùi!". Footer: credit + link Threads (placeholder `#` chờ người dùng cung cấp handle).
- [ ] **Step 6:** Rà bố cục mobile (chữ không chồng bao: section trên mobile đặt chữ nửa dưới màn hình, nền chữ bán trong suốt `bg-theme/80 backdrop-blur` khi cần).
- [ ] **Step 7:** `npm test` PASS, `npm run build` thành công.

### Task 6: Tối ưu, OG, in-app browser, deploy

**Files:**
- Create: `src/components/InAppBanner.jsx`, `public/og.png`, `README.md`
- Modify: `src/lib/device.js`, `index.html`, `src/App.jsx`
- Test: `src/lib/device.test.js`

**Interfaces:**
- Produces: `isInAppBrowser(ua: string): boolean` — true khi UA chứa `Barcelona` (Threads), `Instagram`, `FBAN`, `FBAV`, `FB_IAB`, `Zalo`.

- [ ] **Step 1: Test thất bại**: `isInAppBrowser` true cho UA mẫu Threads iOS (`... Barcelona 289.0.0 ...`), Facebook (`[FBAN/FBIOS;...]`), Zalo; false cho Chrome/Safari desktop.
- [ ] **Step 2:** Viết → PASS. `InAppBanner`: thanh trên cùng "Mở bằng trình duyệt để xem mượt hơn" + nút "Sao chép link" (`navigator.clipboard.writeText(location.href)`); Android thêm link `intent://{host}{path}#Intent;scheme=https;end`.
- [ ] **Step 3:** Hiệu năng: `Canvas frameloop` chuyển `'never'` khi `document.hidden` (visibilitychange), `'always'` khi hiện lại; `performance` drei `PerformanceMonitor` hạ dpr khi tụt fps; lazy-load phần 3D bằng `React.lazy` để HTML hiện trước.
- [ ] **Step 4:** `index.html`: `lang="vi"`, title, description, `og:title`, `og:description`, `og:image` (URL tuyệt đối, cần domain thật), `og:image:width=1200`, `og:image:height=630`, `twitter:card=summary_large_image`, `theme-color`.
- [ ] **Step 5:** `public/og.png` 1200×630: thêm chế độ `?og` dùng `renderShareImage` biến thể 1200×630 để người dùng tự tải (hoặc người dùng cung cấp ảnh).
- [ ] **Step 6:** `npm test` PASS, `npm run build`; báo kích thước bundle (`dist/assets`, gzip).
- [ ] **Step 7:** Deploy (hỏi người dùng: Vercel hay S3 + CloudFront). Người dùng tự chạy Lighthouse mobile + checklist trong spec (test thiết bị thật, app Threads).

---

## Ngoài phạm vi code (người dùng tự làm)

Video quay màn hình 1080×1920, 4 bài Threads + bài hâm nóng 30/1, 5/2, test máy thật, Lighthouse.
