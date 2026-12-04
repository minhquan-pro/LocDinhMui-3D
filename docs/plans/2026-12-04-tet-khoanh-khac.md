# Tết trong từng khoảnh khắc — Kế hoạch

> Thực hiện: superpowers:executing-plans (tự làm) hoặc superpowers:subagent-driven-development. Mỗi task xong → báo cáo, chờ duyệt rồi mới sang task kế.

**Mục tiêu:** Thêm section gallery 12 ảnh thật (Pexels) về Tết, đặt giữa Phong tục và Chọn mẫu bao. Desktop: ghim + cuộn ngang. Mobile và reduced-motion: lưới 2 cột so le.

**Kiến trúc:** Dữ liệu ảnh nằm ở `src/data/gallery.js` (viết tay) và `src/data/gallery-images.json` (do script sinh: kích thước + LQIP). Script `scripts/gallery-images.mjs` dùng ffmpeg (libsvtav1 → AVIF) và cwebp (WebP, LQIP) có sẵn trên máy, nên không thêm dependency. Section `Moments.jsx` dùng `gsap.matchMedia` để chọn chế độ ghim ngang hoặc lưới tĩnh. Bánh chưng 3D là `<BanhChung />` gắn trong Scene chính qua `useAnchor('gallery-banh')`. `useAnchor` đọc vị trí DOM mỗi khung hình, nên bánh trượt theo dải ảnh mà không cần thêm WebGL context.

**Công nghệ:** React 19, GSAP ScrollTrigger (đã có), Lenis (đã có), R3F (đã có), Tailwind 4, Vitest, ffmpeg + cwebp (CLI).

**Spec:** brief "Thêm section mới 'Tết trong từng khoảnh khắc'…" (mục 1–4 + Nghiệm thu), dán trong hội thoại ngày 2026-12-04.

## Ràng buộc chung
- Không thêm comment vào code. Không commit khi chưa được đồng ý.
- Nền `#FFF4E0` + vân noise. Tiêu đề: "Tết là những việc nhỏ, làm cùng nhau."
- Nhãn chú thích: font mono in hoa, dạng `01 / GÓI BÁNH CHƯNG`. Mỗi ảnh có 1 câu ≤ 15 từ, giọng ấm.
- Ảnh: AVIF + WebP, rộng 640 / 1280 / 1920, chất lượng ~75, đặt trong `public/gallery/`. Không phóng to ảnh: bỏ cỡ nào lớn hơn chiều rộng vùng crop.
- `<picture>` + `srcset` + `sizes`, `loading="lazy"`, `decoding="async"`, có `width`/`height`, alt tiếng Việt tả đúng ảnh, có LQIP 20px base64 hiện trong lúc tải.
- Ảnh gốc phải là Tết Việt Nam (không phải Tết Trung Quốc), cạnh dài ≥ 2000px, không mờ. Ảnh nào không đạt thì thay bằng ảnh Pexels cùng chủ đề và ghi lại lý do.
- Ghi nguồn: dòng "Ảnh: [tác giả] / Pexels" cuối section, mỗi tên là một link, và ghi thêm trong lightbox.
- Tải ban đầu của section ≤ 1.5MB (desktop). Chỉ preload 2 ảnh đầu khi section còn cách khung nhìn 600px (IntersectionObserver `rootMargin: '600px'`).
- Lighthouse Performance không được tụt quá 5 điểm so với bản trước khi thêm section.
- Thẻ chữ đỏ son 1: "Thịt mỡ, dưa hành, câu đối đỏ / Cây nêu, tràng pháo, bánh chưng xanh". Thẻ 2: "Mùng một Tết cha, mùng hai Tết mẹ, mùng ba Tết thầy".

## Câu hỏi mở (hỏi người dùng trước Task 2)
- Spec ghi nhãn "05 / …", nhưng `Section` tự đánh số theo vị trí trong `SECTIONS`. Section này đứng thứ 4 (sau hero, nam-dinh-mui, phong-tuc) nên tự động sẽ ra "03". Cần hỏi: giữ cách đánh số tự động ("03"), hay ép thành "05"?

## Điểm cần soát kỹ (Review Focus)
1. **Phần ghim ảnh hưởng các section sau.** Pin tạo thêm chiều cao trang. Bao lì xì 3D (`useScrollTimeline`) phải vẫn tới đúng pose ở Chọn mẫu, Nhận lì xì… và link `#chon-mau` phải nhảy đúng chỗ. Kiểm bằng ảnh chụp tại `#chon-mau` sau khi cuộn qua gallery (Task 5).
2. **Đổi cỡ cửa sổ qua mốc 1024px, hoặc xoay máy.** `gsap.matchMedia` phải gỡ pin, không để sót `transform` trên dải ảnh, và lưới hiện đúng (Task 3, kiểm bằng ảnh chụp sau resize).
3. **Dùng bàn phím trong dải ngang.** Tab tới ảnh đang nằm ngoài khung phải cuộn trang tới đúng ảnh đó (dùng `scrollForIndex`). Đóng lightbox thì focus trả về ảnh vừa mở (Task 3 + 4).
4. **Mở lightbox.** Lăn chuột không được cuộn trang phía sau (dùng `<dialog>` + `data-lenis-prevent`). Esc đóng được. ←/→ quay vòng từ 12 về 01 (Task 4, test `wrap`).
5. **Ảnh lỗi 404 hoặc mất mạng.** LQIP và alt vẫn còn, khung không đổi kích thước vì đã có `width`/`height` + `aspect-ratio` (Task 2, test file tồn tại).

---

### Task 1: Lấy ảnh, xử lý ảnh, dữ liệu gallery

**Files:**
- Create: `scripts/gallery-images.mjs`, `src/data/gallery.js`, `src/data/gallery-images.json` (do script sinh), `src/data/gallery.test.js`, `public/gallery/*`
- Ảnh gốc tải về để ở scratchpad, không đưa vào repo.

**Interfaces:**
- Produces: `GALLERY: Array<{ id: '01'..'12', title, caption, alt, author, authorUrl, pexelsUrl, src: string /*file gốc*/, crop: { aspect: '4/5'|'3/4'|'2/3'|'1/1'|'3/2'|'16/9', focusX?: 0..1, focusY?: 0..1 }, size: 'sm'|'md'|'lg'|'xl', tilt?: -2|2, polaroid?: true, tape?: true }>`
- Produces: `IMAGES: { [id]: { w, h, widths: number[], lqip: 'data:image/webp;base64,…' } }` (import JSON)
- Produces: `QUOTES`: mảng 2 thẻ chữ; `TRACK`: thứ tự hiển thị `['01','02','03','q0','04','05','06','07','banh','08','09','10','q1','11','12']`
- File ra: `public/gallery/{id}-{w}.{avif,webp}`

- [ ] **Bước 1: Tải 12 ảnh.** Với mỗi slug trong spec, lấy ID số ở cuối slug, rồi tải `https://images.pexels.com/photos/{id}/pexels-photo-{id}.jpeg` về một thư mục riêng trong scratchpad. Tên tác giả và link lấy từ trang `https://www.pexels.com/photo/{slug}/` (thẻ og hoặc agent `web-fetch`). Nếu Pexels chặn → dừng và hỏi người dùng.
- [ ] **Bước 2: Soát từng ảnh.** Đo kích thước bằng `ffprobe`, rồi xem ảnh thu nhỏ bằng Read. Ghi đạt hoặc không đạt và lý do (không phải Tết VN, cạnh dài < 2000, mờ). Ảnh không đạt thì tìm ảnh thay trên Pexels cùng chủ đề và ghi vào `progress.md` dưới dạng `Ruling: thay 0X …`.
- [ ] **Bước 3: Viết test** `src/data/gallery.test.js`:
  - `GALLERY` có 12 phần tử, id từ `'01'` tới `'12'`, không trùng.
  - Mỗi phần tử có `caption.split(/\s+/).length <= 15`, `alt.length > 0`, `title` là chữ in hoa, `authorUrl` bắt đầu bằng `https://www.pexels.com/`.
  - Với mỗi id: `IMAGES[id]` có `w`, `h`, `lqip` bắt đầu bằng `data:image/webp;base64,`. Mỗi `width` trong `widths` có đủ file `.avif` và `.webp` trong `public/gallery` (kiểm bằng `fs.existsSync`). `widths` là tập con của `[640,1280,1920]` và không rỗng.
  - Tổng dung lượng bản `.avif` 640 của 2 ảnh đầu cộng các ảnh nằm trong màn đầu (`TRACK` tới hết `'03'`) phải ≤ 1.5MB.
- [ ] **Bước 4: Chạy** `npx vitest run src/data/gallery.test.js`. Kỳ vọng: FAIL (chưa có file).
- [ ] **Bước 5: Viết `scripts/gallery-images.mjs`.** Script đọc `GALLERY`, rồi với mỗi ảnh:
  - Crop đúng `aspect` quanh điểm `focus` bằng `ffmpeg -vf crop=…,scale=W:-2`.
  - AVIF: `-c:v libsvtav1 -crf 35 -frames:v 1 -pix_fmt yuv420p` (tương đương q≈75).
  - WebP: `cwebp -q 75`.
  - LQIP: rộng 20px, `cwebp -q 40`, chuyển sang base64.
  - Ghi ra `gallery-images.json`.
  - Chạy: `node scripts/gallery-images.mjs <thư-mục-ảnh-gốc>`. Nếu svtav1 không xuất được AVIF tĩnh thì dừng và hỏi người dùng (phương án dự phòng là devDependency `sharp`).
- [ ] **Bước 6: Viết `gallery.js`.**
  - Câu chú thích nháp lấy từ spec cho 01 (gói bánh), 08 (đi lễ), 12 (pháo hoa). Các câu còn lại viết lại sau khi đã xem ảnh, ≤ 15 từ.
  - Kích thước/nghiêng/polaroid/băng dính: 01 lg · 02 sm polaroid −2° băng dính · 03 md · 04 lg · 05 md polaroid +2° · 06 md băng dính · 07 lg · 08 md polaroid −2° · 09 sm · 10 lg băng dính · 11 md polaroid +2° · 12 xl.
  - `aspect` chọn theo hướng ảnh gốc.
- [ ] **Bước 7: Chạy** `npm test`. Kỳ vọng: PASS toàn bộ.
- [ ] **Bước 8:** Ghi ruling vào `progress.md`, rồi báo cáo bảng 12 ảnh (đạt / thay thế + lý do).

### Task 2: Đăng ký section + Photo + lưới tĩnh (mobile / reduced-motion)

**Files:**
- Modify: `src/sections.js` (thêm `{ id: 'khoanh-khac', label: 'TẾT TRONG TỪNG KHOẢNH KHẮC', bg: '#fff4e0', ink: '#1a1a1a', layout: 'gallery' }` sau `phong-tuc`)
- Modify: `src/three/poses.js` (`SECTION_IDS`, thêm pose ở vị trí 3 trong `desktop` và `mobileY`)
- Modify: `src/sections.test.js`, `src/three/poses.test.js` (danh sách 8 id)
- Modify: `src/App.jsx` (`<Moments />` sau `<Customs />`)
- Modify: `src/index.css` (class `.giay-noise`: nền SVG `feTurbulence` dạng data-URI, opacity thấp)
- Create: `src/sections/Moments.jsx`, `src/components/gallery/Photo.jsx`, `src/lib/gallery.js`, `src/lib/gallery.test.js`

**Interfaces:**
- Consumes: `GALLERY`, `IMAGES`, `TRACK`, `QUOTES` (Task 1)
- Produces: `srcSet(id: string, ext: 'avif'|'webp', widths: number[]) => string` · `sizesFor(item) => string` · `<Photo item index onOpen(index) eager? />` (`eager` dùng cho preload)
- Produces: `Moments` render `<ol data-track>`, mỗi ô có `data-index`

- [ ] **Bước 1: Viết test `src/lib/gallery.test.js`.**
  - `srcSet('01','avif',[640,1280])` phải bằng `'/gallery/01-640.avif 640w, /gallery/01-1280.avif 1280w'`.
  - `sizesFor({size:'lg', crop:{aspect:'4/5'}})` phải chứa `'(min-width: 1024px)'` và `'50vw'`.
- [ ] **Bước 2:** Sửa `sections.test.js` và `poses.test.js` thành 8 id, có `'khoanh-khac'` ở vị trí 3. Chạy `npm test`. Kỳ vọng: FAIL.
- [ ] **Bước 3: Cài đặt.**
  - `srcSet` / `sizesFor` trong `src/lib/gallery.js`. Chiều cao desktop: sm 34vh, md 48vh, lg 62vh, xl 70vh. Desktop `sizes` = `calc(<h>vh * <tỉ lệ>)`, mobile là `50vw`.
  - Pose envelope ở gallery: thu nhỏ và đậu ở góc trên phải, ngoài vùng ảnh (`position [2.9, 1.9, -0.5]`, `scale 0.35`, mobile `scale 0.25`). Ghi ruling.
  - `Photo`:
    - `<button>` chứa `<picture>` (avif, rồi webp, rồi `<img>` webp 640).
    - Nền khung là LQIP (`background-image`), `aspect-ratio` lấy theo crop.
    - Viền trắng `p-2 pb-8` nếu là polaroid. Băng dính là `span` giấy bán trong ở góc.
    - Chú thích là `<figcaption>` (`01 / TITLE` mono + 1 câu). Hover: ảnh `scale-[1.03]`, chú thích hiện đầy đủ. Luôn hiện trên mobile.
  - `Moments`:
    - `Section` + nền `.giay-noise`. Tiêu đề bên trái.
    - Lưới `grid-cols-2`, cột phải lệch xuống (`translate-y` ở ô lẻ), ảnh 640.
    - Ô `q0`/`q1` là thẻ đỏ son `bg-son text-giay`. Ô `banh` là ô trống `data-anchor="gallery-banh"`.
    - Dòng credit cuối section: `Ảnh: <a>tác giả</a>, … / Pexels`, gộp các tên trùng.
  - `Scene.jsx`: `<BanhChung />` nhỏ xoay chậm (tắt xoay khi `reducedMotion`), gắn qua `useAnchor('gallery-banh')`.
- [ ] **Bước 4: Chạy** `npm test && npm run build`. Kỳ vọng: PASS + build OK, không có cảnh báo xung đột màu/bố cục giữa các section liền kề.
- [ ] **Bước 5:** Chụp 390×844 bằng Playwright: lưới 2 cột, chú thích, credit, bánh chưng nằm đúng ô. Báo cáo.

### Task 3: Desktop: ghim + cuộn ngang, parallax, thanh tiến trình

**Files:**
- Modify: `src/sections/Moments.jsx`, `src/lib/gallery.js`, `src/lib/gallery.test.js`

**Interfaces:**
- Produces: `activeIndex(progress: 0..1, centers: number[] /*tâm ảnh theo x, tính bằng px từ đầu dải*/, travel: number, viewport: number) => 0..11` (ảnh có tâm gần giữa khung nhất) · `scrollForIndex(i, centers, travel, viewport, start, end) => number` (scrollY cần tới)

- [ ] **Bước 1: Viết test.**
  - `activeIndex(0, [100,500,900], 800, 400)` phải bằng `0`.
  - `activeIndex(1, [100,500,900], 800, 400)` phải bằng `2`.
  - `scrollForIndex` trả về giá trị nằm trong `[start, end]`, và đưa ảnh thứ i về giữa khung (đúng với 3 ảnh mẫu trên).
- [ ] **Bước 2:** Chạy test. Kỳ vọng: FAIL. Cài đặt. Chạy lại. Kỳ vọng: PASS.
- [ ] **Bước 3: Cài đặt** `gsap.matchMedia()` với điều kiện `'(min-width: 1024px) and (prefers-reduced-motion: no-preference)'`. Nhánh này:
  - Chuyển dải ảnh sang `flex` ngang. Ảnh so le trên/dưới theo vị trí chẵn/lẻ.
  - Ghim khối bên trong section (không ghim cả `Section`, để giữ `Wave`): `pin: true, scrub: 1`, `end: '+=' + travel`.
  - Tween `x: -travel`, với `travel = track.scrollWidth - innerWidth`. Kết thúc khi ảnh 12 (pháo hoa) nằm trọn trong khung.
  - Mỗi `<img>`: `scale 1.08 → 1`, dùng `containerAnimation` cùng `scrub`.
  - Thanh tiến trình mảnh dưới dải: chiều rộng theo `progress`, kèm `01 / 12` tính bằng `activeIndex`.
  - `onFocus` của ảnh: gọi `window.scrollTo` (hoặc `lenis.scrollTo` nếu dùng được) tới `scrollForIndex(...)`.
  - Khi rời nhánh: matchMedia tự revert, quay về lưới tĩnh của Task 2.
- [ ] **Bước 4:** `npm run build`. Chụp 1440×900 ở đầu / giữa / cuối dải, sau đó resize xuống 900px và chụp thêm 1 ảnh để kiểm Review Focus 2. Báo cáo.

### Task 4: Lightbox

**Files:**
- Create: `src/components/gallery/Lightbox.jsx`
- Modify: `src/sections/Moments.jsx`, `src/lib/gallery.js`, `src/lib/gallery.test.js`

**Interfaces:**
- Produces: `wrap(i: number, n: number) => number` · `<Lightbox index: number|null onClose() onStep(delta: -1|1) />`

- [ ] **Bước 1: Viết test.** `wrap(-1, 12)` → `11`, `wrap(12, 12)` → `0`, `wrap(5, 12)` → `5`. Chạy → FAIL → cài đặt → PASS.
- [ ] **Bước 2: Cài đặt `Lightbox`.**
  - Dùng `<dialog>` native với `showModal()`, có `data-lenis-prevent`, `aria-label` là tiêu đề ảnh.
  - Ảnh dùng cỡ 1920 (`sizes="100vw"`), kèm chú thích và dòng "Ảnh: <a>tác giả</a> / Pexels".
  - Phím: ←/→ gọi `onStep`, Esc dùng `cancel` mặc định của dialog. Có nút Trước / Sau / Đóng.
  - Vuốt: `pointerdown` / `pointerup`, |dx| > 50px thì đổi ảnh.
  - Khi đóng: focus trả về `button[data-index=i]`.
  - Reduced-motion: không có hiệu ứng chuyển ảnh.
- [ ] **Bước 3:** `npm test && npm run build`. Chụp lightbox ở 1440. Báo cáo.

### Task 5: Preload, hiệu năng, nghiệm thu

**Files:**
- Modify: `src/sections/Moments.jsx`
- Ảnh nghiệm thu lưu vào `docs/screenshots/khoanh-khac-*.png`

- [ ] **Bước 1: Đo Lighthouse trước.** `git stash` phần Moments là rủi ro, nên thay vào đó build commit hiện tại trong một worktree tạm. Chạy `npx lighthouse http://localhost:4173 --preset=desktop` và bản mobile mặc định, mỗi bản 3 lần, lấy trung vị.
- [ ] **Bước 2: Preload.** Một `IntersectionObserver` (`rootMargin: '600px'`) trên section, chạy một lần: chèn `<link rel="preload" as="image" type="image/avif" imagesrcset imagesizes>` cho 2 ảnh đầu, rồi ngắt observer.
- [ ] **Bước 3: Đo tải ảnh.** Dùng Playwright (network) đo tổng byte ảnh `/gallery/` tải khi cuộn tới đầu section ở 1440×900. Kỳ vọng ≤ 1.5MB.
- [ ] **Bước 4: Đo Lighthouse sau.** Chạy Lighthouse như bước 1. Kỳ vọng: tụt ≤ 5 điểm ở cả desktop và mobile.
- [ ] **Bước 5: Chụp nghiệm thu.**
  - 1440: đầu / giữa / cuối dải, và lightbox.
  - 390: lưới.
  - `#chon-mau` sau khi cuộn qua gallery (Review Focus 1).
  - Kiểm 0 lỗi console, 0px tràn ngang.
- [ ] **Bước 6:** Ghi `complete (no commits, tests: …, build ok, Lighthouse trước/sau, byte ảnh, ảnh docs/screenshots/khoanh-khac-*.png)` vào `progress.md`. Báo cáo kèm danh sách ảnh đã thay và lý do.
