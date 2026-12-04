# SDD ledger — plan: docs/plans/2026-12-04-loc-dinh-mui-landing-3d.md

Executor: inline (executing-plans), gate sau mỗi task theo yêu cầu người dùng. Không commit (git root = /Users/minhquan).

Task 1: Ruling: accent chỉ đạt AA trên Đỏ Phúc (Vàng Mai 3.71, Hồng Đào 3.06, Dê 2.79) — accent chỉ dùng trang trí, nút dùng nền ink/chữ bg (≥ 8.59) — nếu sai: chữ accent nhỏ khó đọc.
Task 1: Ruling: store thêm `prevThemeIndex` (Task 4 cần màu uFrom) và `finishOpening()` (kết thúc `opening` → `opened`) — plan thiếu bước chuyển này — đổi tên nếu Task 4/5 cần khác.
Task 1: Ruling: App tạm gọi `finishTransition()` sau 600ms khi đổi mẫu (đúng nhánh dự phòng CSS fade) — Task 4 thay bằng kết thúc shader — nếu quên, nút bị khóa 600ms thay vì 1.1s.
Task 1: Ruling: mốc âm lịch ghi 23 và 29 tháng Chạp (tháng Chạp năm Bính Ngọ thiếu, theo ngày dương trong spec 30/1 và 5/2) — nếu sai lịch: sửa chữ trong YearOfGoat.jsx.
Task 1: complete (no commits, tests: npm test → 9/9 passed; npm run build → ok, bundle JS 72 kB gzip, CSS 4.7 kB gzip)
Task 2: Ruling: thêm `envelope` + `envelopeInk` vào mỗi theme — thân bao trùng màu nền trang sẽ chìm — chỉnh màu nếu bạn muốn bao khác.
Task 2: Ruling: Environment dùng Lightformer tự dựng thay vì `preset="apartment"` — preset tải file HDR từ CDN ngoài, chậm/lỗi trong in-app browser — nếu sai: phản chiếu kém "thật" hơn chút.
Task 2: Ruling: Envelope nhận `ref` như prop (React 19) thay vì forwardRef — cùng hành vi, React 19 khuyến nghị — không có chi phí.
Task 2: Ruling: thêm patterns.test.js (smoke test 4 họa tiết với ctx giả); test viết sau code nên không có pha RED — chỉ bắt lỗi ném/thiếu painter, không kiểm hình vẽ.
Task 2: Ruling: Canvas dùng `eventSource={mainRef}` + pointer-events none — chữ/nút HTML vẫn bấm được dù canvas phủ trên — Task 4 cần cho click vào bao.
Task 2: complete (no commits, tests: npm test → 20/20 passed; npm run build → ok, JS 336 kB gzip — cần lazy-load ở Task 6)
Task 2 (sửa theo phản hồi "xấu, không phải 3D"): Ruling: bao nghiêng sẵn [0.12,-0.45,0.06] + lắc chậm quanh trục Y ±0.35 rad (tắt khi reduced-motion) để thấy khối; Task 3 sẽ điều khiển group ngoài, lắc nằm ở group trong — nếu chồng chuyển động khó chịu: giảm biên độ lắc.
Task 2: Ruling: mặt trước tách thành plane riêng có metalnessMap/roughnessMap/bumpMap vẽ từ cùng họa tiết (nét = nhũ kim loại bóng, nổi; giấy = nhám, có vân) — thân dùng RoundedBox dày 0.05 — chi phí: 3 canvas 512×1024 thay vì 1.
Task 2: Ruling: họa tiết Phúc bỏ hình thoi, thay bằng sóng nước cuộn + 24 hạt châu + góc xoắn; dải trên ghi "CUNG CHÚC TÂN XUÂN".
Task 2: re-verified (tests: npm test → 21/21 passed; npm run build → ok)
Task 3: Ruling: Lenis dùng `new Lenis({ anchors: true })` + gsap.ticker thay vì `<ReactLenis>` — đúng mẫu README Lenis 1.3, ít lớp hơn — không đổi hành vi.
Task 3: Ruling: một timeline scrub duy nhất (hero top → countdown top), mỗi đoạn dài bằng khoảng cách offsetTop giữa 2 section, thay vì 5 ScrollTrigger riêng — tránh 5 tween tranh cùng thuộc tính — chi phí: nếu chiều cao section đổi sau khi tải (font về muộn, resize) thì điểm đổi pose lệch nhẹ tới khi reload.
Task 3: Ruling: góc xoay cộng dồn (2π) thay vì quay về 0 — tránh bao "tua ngược" khi sang section sau.
Task 3: Ruling: gsap.matchMedia cần khóa `all` — nếu thiếu, desktop không reduced-motion không có điều kiện nào khớp và timeline không chạy (đã đọc gsap-core.js để xác nhận).
Task 3: Ruling: tách poses.js + poses.test.js (plan không có test cho Task 3); mobile: x×0.4, scale 0.75, y riêng để chừa chỗ chữ ở nửa dưới.
Task 3: Ruling: nắp mở theo cuộn qua `envelopeState.open` (object GSAP tween, không phải React state); reduced-motion mờ qua `envelopeState.fade` → opacity material.
Task 3: complete (no commits, tests: npm test → 27/27 passed; npm run build → ok, JS 390 kB gzip)
Task 4: Ruling: store.test.js pass ngay lần đầu (store đã đủ từ Task 1, plan dự liệu "FAIL nếu store chưa đúng") — không có pha RED.
Task 4: Ruling: shader bỏ `uFrom` — vùng ngoài vệt mực trong suốt nên trang (màu cũ) lộ ra, khi vệt phủ hết mới đổi CSS vars và ẩn plane — liền mạch vì cùng màu; chữ HTML đổi màu ở cuối (1.1s chữ cũ trên nền mới).
Task 4: Ruling: plane mực vẽ ở depth 0.9999 + depthTest bật thay vì renderOrder thấp — three luôn vẽ vật trong suốt sau vật đặc, renderOrder không đưa nó ra sau bao được.
Task 4: Ruling: dùng ShaderMaterial thuần thay drei shaderMaterial, instancedMesh thuần thay drei Instances — cùng 1 draw call, bớt 220 component React — không đổi hành vi.
Task 4: Ruling: dự phòng shader lỗi qua `gl.debug.onShaderError` + `gl.compile()` lúc mount; nếu three chỉ kiểm lỗi lúc vẽ lần đầu thì lần đổi mẫu đầu tiên chờ 1.1s mới đổi màu, các lần sau dùng CSS fade.
Task 4: Ruling: bấm vào bao bị bỏ qua nếu target là a/button/input/label (canvas nhận sự kiện từ <main>, nút nằm đè lên bao sẽ kích hoạt cả hai).
Task 4: Ruling: bao đổi họa tiết ngay khi bấm (không chờ mực loang xong).
Task 4: complete (no commits, tests: npm test → 32/32 passed; npm run build → ok, JS 391 kB gzip)
Task 5: Ruling: thêm `slugify(name)` cho tên file ảnh (li-xi-nguyen-thi-dao.png), có test — plan chỉ ghi `{slug}`.
Task 5: Ruling: `cleanName` cắt theo grapheme (Intl.Segmenter) để không xé đôi emoji; test emoji gia đình.
Task 5: Ruling: thời gian rung (700ms) do LuckyMoney giữ bằng setTimeout → finishOpening(), không do Envelope — nếu máy không có WebGL (không có useFrame) bao vẫn "mở" được.
Task 5: Ruling: nắp chỉ mở khi `opened` (sau khi rung), lúc `opening` chỉ rung trục Z.
Task 5: Ruling: hiện ảnh xem trước + chú thích "nhấn giữ ảnh để lưu" — trình duyệt trong app Threads/iOS thường chặn `a[download]`; nút "Chia sẻ" chỉ hiện khi `navigator.canShare({files})`.
Task 5: Ruling: đổi mẫu sau khi mở bao sẽ tạo lại ảnh theo mẫu mới (spec: ảnh có "mẫu bao đang chọn").
Task 5: Ruling: khay mứt có tư thế riêng `getTrayPose` + giá trị `tray` trong timeline (trồi lên từ y=-4.5 khi cuộn vào section đếm ngược); pose countdown đổi thành y=-0.5, ngả x=-1.15 rad để bao "nằm" vào khay (pose cũ y=-1.1 làm khay rơi ra ngoài khung nhìn, đáy khung ở y≈-1.89).
Task 5: Ruling: mobile chưa chỉnh thêm chữ (Step 6) ngoài nền bán trong suốt sẵn có ở thẻ phong tục và thẻ kết quả lì xì — chưa xem bằng mắt.
Task 5: complete (no commits, tests: npm test → 49/49 passed; npm run build → ok, JS 395 kB gzip)

# Redesign — plan: docs/plans/2026-12-04-redesign-nhip-tap-chi.md
R1: Ruling: màu theo từng section dùng biến CSS `--bg/--ink` gắn trên mỗi `<section>` (component `<Section>`) — các class cũ `bg-theme`, `text-ink` tự đổi theo section, không phải viết lại hết — chi phí: không có.
R1: Ruling: theme bỏ `bg/ink/accent`, thay bằng `pickBg/pickInk` (chỉ section Chọn mẫu dùng); ảnh chia sẻ và vệt mực dùng `pickBg/pickInk`.
R1: Ruling: thêm `resolveSections(theme)` và `cssColors()` vào sections.js — test luật "liền nhau không trùng màu" cho cả 4 mẫu; plan chỉ nêu `adjacentConflicts`.
R1: Ruling: nhãn mono đặt tuyệt đối góc trên trái (top-24) để không phá bố cục flex của section; Hero tự vẽ nhãn riêng ở R2.
R1: Ruling: sóng lượn đặt z-0 (dưới canvas 3D z-10) — z cao hơn sẽ cắt ngang bao khi bao bay qua ranh giới section.
R1: Ruling: menu xác định nền tối/sáng bằng `contrastRatio` với kem và đen, không cần thêm cờ `dark` vào dữ liệu.
R1: Ruling: `fsevents` (từ vitest) xin chạy install script — không duyệt, không cần cho dự án.
R1: Ruling: vệt mực tạm thời vẫn phủ toàn màn hình (R3 mới cắt theo khung section Chọn mẫu); bao vẽ "Phúc" bằng Dancing Script cho cả 4 mẫu tới R3.
R1: complete (no commits, tests: npm test → 61/61 passed; npm run build → ok, JS 398 kB gzip, CSS 13.9 kB gzip)
R2: Ruling: con số thứ 3 ghi "12" + chú thích "con giáp, Dê đứng thứ 8" (spec "12 · con giáp thứ 8" đọc như Dê đứng thứ 12).
R2: Ruling: bỏ danh sách mốc ông Táo / tất niên ở section Năm Đinh Mùi — spec mới thay bằng 3 con số; ngày 6/2/2027 vẫn còn, ông Táo 30/1 và tất niên 5/2 không còn hiện trên trang.
R2: Ruling: thẻ phong tục có tabIndex=0 để người dùng bàn phím cũng thấy nghiêng (và R3 cho bao bay tới khi focus).
R2: Ruling: section Nhận lì xì: tiêu đề kem/vàng nhũ trên nền xanh đêm, form + kết quả nằm trong card kem viền đen bóng đổ cứng (biến --bg/--ink đặt lại trong card nên class cũ vẫn dùng được).
R2: Ruling: Hỏi đáp dùng <details name> (mở câu này tự đóng câu kia ở trình duyệt hỗ trợ), câu đầu mở sẵn.
R2: Ruling: mobile chừa ~40–48svh phía trên ở Hero, Năm Đinh Mùi, Chọn mẫu, Nhận lì xì cho bao 3D (R3 đặt pose khớp).
R2: Ruling: tách centerOf() sang src/lib/screen.js (Hero và Chọn mẫu cùng dùng).
R2: complete (no commits, tests: npm test → 61/61 passed; npm run build → ok; grep dist có đủ 7 tiêu đề, 3 câu hỏi, marquee, mẹo xông đất)
R3: Ruling: test cũ "năm Đinh Mùi lộn sang trái (x<0)" thay bằng "lộn đúng một vòng" — bố cục mới đặt bao ở cột phải; vị trí x được test riêng.
R3: Ruling: `inkRect` thêm tham số `minVisible` (mặc định 0.5 khi quyết định có loang không, 0 khi đang loang) — nếu không, cuộn giữa chừng làm vệt mực biến mất đột ngột; có test.
R3: Ruling: phải gọi `document.fonts.load()` tường minh cho Dancing Script/Bricolage trước khi vẽ canvas (`loadCanvasFonts`) — font chỉ dùng trên canvas không bao giờ được trình duyệt tự tải, `document.fonts.ready` không chờ chúng.
R3: Ruling: bao bay tới thẻ phong tục bằng một group bọc NGOÀI group timeline (offset theo toạ độ thế giới, không bị xoay/scale của pose) — đích là mép trên thẻ (72% chiều ngang) để bao "ló" lên sau thẻ, vì thẻ HTML (z-20) nằm trên canvas (z-10) và sẽ che bao nếu đặt đè lên giữa thẻ.
R3: Ruling: tắt bay-tới-thẻ khi reduced-motion; bỏ qua thẻ đã cuộn khỏi màn hình (phòng trình duyệt không phát pointerleave khi cuộn).
R3: Ruling: tem tròn là con của group timeline (lộn nhào cùng bao như sticker trên lon), nằm ngoài Float/lắc; ký tự ★ ở giữa.
R3: Ruling: Vàng Mai/Hồng Đào vẽ chữ thư pháp trong con ấn tròn (cành hoa chiếm thân bao), Dê vẽ "Vui" dưới mặt dê, Đỏ Phúc giữ huy chương giữa + 6 đám mây cát tường.
R3: complete (no commits, tests: npm test → 79/79 passed; npm run build → ok, JS 402 kB gzip)
R3 (phản hồi "chữ khó đọc khi nhìn đối diện"): Ruling: nét nhũ metalness 1 phản chiếu vùng môi trường tối phía trước → chữ thành nâu đen khi bao quay thẳng; thêm Lightformer mềm trước mặt bao, metalness 0.7, roughness nét 0.43, bumpScale 0.6; tem dời xuống mép phải (không che "CUNG CHÚC TÂN XUÂN").
R4: Ruling: `stepPendulum` chia bước tối đa 1/30s — một khung hình giật dài (tab quay lại) không làm con lắc nổ số; có test.
R4: Ruling: `useAnchor(name, depth)` tìm phần tử theo `data-anchor`, ẩn vật thể khi phần tử ngoài màn hình ±200px hoặc display:none (mobile) — tiết kiệm draw call.
R4: Ruling: vị trí neo chọn để không đè bao: đèn lồng sát mép phải Hero (right 3%), cành đào góc dưới phải Phong tục (lấp ló sau thẻ), dê dời right 9% và pose bao năm Đinh Mùi lên [1.2, 0.7] scale 0.8 để tách khỏi dê.
R4: Ruling: test "mobile scale = 0.75" tổng quát thành "mobile = desktop × 0.75 cho mọi section" (pose có scale riêng).
R4: Ruling: đèn lồng, câu đối, dê không mount trên mobile; cành mai/đào và đồng xu thu nhỏ trên mobile.
R4: Ruling: cánh mai màu hổ phách #ffb703 thay vì vàng tươi — vàng tươi chìm vào nền Hero #FFD23F.
R4: Ruling: lực đẩy đèn lồng = gió sin + tốc độ cuộn (scrollY/giây × 0.004) + tốc độ chuột khi chuột cách đèn < 0.5 đơn vị.
R4: complete (no commits, tests: npm test → 84/84 passed; npm run build → ok, JS 405 kB gzip)
R5-pre: Ruling: bỏ menu (Nav.jsx) theo yêu cầu người dùng — nút 'Nhận lì xì' cố định không còn, chỉ còn nút ở Hero.
R5: Ruling: thêm `tickSky()` thuần (hẹn giờ + bắn pháo) để test được "section khuất thì không bắn thêm, hạt cũ vẫn tàn hết" — plan chỉ nêu stepParticles.
R5: Ruling: vòng rAF của Sky tự dừng hẳn khi section khuất VÀ không còn hạt nào (không chỉ dừng bắn) — 0 CPU khi không xem; IntersectionObserver đánh thức lại.
R5: Ruling: pháo giấy bắn từ mép trên card (card z-20 che canvas pháo z-0), mỗi lần `opened` chuyển true là một lần bắn; "Lấy lời chúc khác" không bắn lại.
R5: Ruling: hoa rơi 120 desktop / 40 mobile (trước 220/80).
R5: Ruling: rà mobile bằng grep lưới nhiều cột không có breakpoint — chỉ còn 4 ô đếm ngược (chủ ý; 4×72px + 3×12px = 324px ≤ 358px).
R5: complete (no commits, tests: npm test → 90/90 passed; npm run build → ok, JS 406 kB gzip)
R6: Ruling: dùng Playwright 1.65 headless (Chromium + SwiftShader) cài trong scratchpad, không thêm vào package.json của dự án; script nghiệm thu ở scratchpad/scripts/accept.mjs, ảnh + report.json lưu docs/screenshots/.
R6: Ruling: lần chụp 1 thấy chữ "biến mất" ở Phong tục — đo elementsFromPoint/stacking thì thứ tự lớp đúng (chữ z-20 trên canvas z-10); nguyên nhân là chữ kem nằm trên thiệp kem → lỗi vị trí, không phải lỗi lớp.
R6: Ruling: pose có trường `mobile` ghi đè (Phong tục, Hỏi đáp, Đếm ngược) vì công thức x×0.3 / scale×0.75 làm bao đè tiêu đề; có test.
R6: Ruling: sửa vị trí sau ảnh chụp: thiệp Phong tục xuống y=-1.15; bao Hỏi đáp sang cột trái trống [-2.2,-0.75]; khay mứt + bao Đếm ngược nhỏ lại, nâng lên khỏi footer; cành mai Hero xuống góc dưới trái (scale 0.7); đèn lồng lùi vào right 8%; dê lùi vào right 14%; đồng xu tắt trên mobile; số trang "01 / 04" trên mobile chuyển vào dòng nhãn.
R6: Ruling: FPS headless (SwiftShader, không GPU): desktop 25 fps / khung tệ nhất 200ms, mobile 46 fps / 50ms — chỉ tham khảo, phải đo lại trên máy thật.
R6: Final review: self-review qua ảnh chụp (không spawn reviewer agent vì người dùng chưa yêu cầu).
R6: complete (no commits, tests: npm test → 92/92 passed; npm run build → ok; acceptance: 0 xung đột màu/bố cục, 4/4 font có dấu tiếng Việt, 0 lỗi console, 0px tràn ngang, 14 ảnh)
P1 (thanh chọn mẫu Hero): Ruling: thêm framer-motion theo yêu cầu (bundle +~30 kB gzip); nền ô chọn dùng `swatch` mới trong themes.js; `MotionConfig reducedMotion="user"` tắt trượt; ảnh nghiệm thu docs/screenshots/picker-*.png. complete (no commits, tests: 97/97, build ok)
Sau R6: Ruling: cành hoa Hero đổi sang đào (người dùng gọi "cây đào"), neo vào hàng nút Hero (absolute top-full mt-20 left-40) để luôn nằm trong khoảng trống dưới nút, trên marquee, mọi chiều cao màn hình; mobile giữ góc trên trái. `useAnchor` nay chọn phần tử neo đang hiển thị (offsetParent ≠ null) khi có nhiều neo cùng tên. (prop tilt/hang thử nghiệm đã gỡ).
Sau R6: Ruling: xoá dải marquee (Marquee.jsx + keyframes) theo yêu cầu người dùng.
Goat redesign: Ruling: không dùng `<Bounds>` (dời camera chung của cả trang) — dê tự kẹp x và thu scale theo nửa khung nhìn tại độ sâu của nó, lề 1.2.
Goat redesign: Ruling: không dùng `<Environment preset="apartment">` (thay env của cả trang + tải HDR ngoài) — key/rim là pointLight có distance đi theo dê.
Goat redesign: Ruling: bỏ ContactShadows (đổ vệt lệch dưới group bị scale/nghiêng, render lại cả scene mỗi khung) — thay bằng bóng mờ radial texture.
Goat redesign: Ruling: dê hiện cả trên mobile (khối h-64 cuối section Năm Đinh Mùi); desktop neo right 14%, bottom 47% để không chạm đường kẻ 3 con số.
Goat redesign: complete (no commits, tests: npm test → 97/97 passed; npm run build → ok; ảnh docs/screenshots/goat-{desktop,mobile}-{34,front}.png)
Sau R6: Ruling: thanh chọn mẫu đè đáy bao ở Hero → bao Hero nâng lên y=0.15, scale 0.92 (đáy bao ~70% chiều cao), bỏ mb-6 dưới thanh pill, tâm vòng đồng xu dời lên 46%; chữ LỘC desktop cỡ clamp(8rem,(70vw−33rem)×1.12,30rem) để không lấn cột chữ ở màn 1280px (chữ LỘC đen trùng màu tiêu đề). Kiểm bằng ảnh 1440×900 và 1280×720.
Sau R6: Ruling: theo yêu cầu, cành đào Hero về vị trí ban đầu R4 (desktop top 16% left 6%, scale 1; mobile top 13% left 3%, scale 0.55) — chồng lên nhãn mono, nhãn vẫn nằm trên lớp 3D.
Task 6: Ruling: tách phần 3D thành chunk lazy (`Stage.jsx`, React.lazy) + tách hàm tạo texture three sang `textures.js` để `patterns.js` (dùng cho ảnh chia sẻ, bao dự phòng) không kéo three vào bundle chính — JS ban đầu 406 → 183 kB gzip, chunk 3D 273 kB tải sau.
Task 6: Ruling: InkTransition lần mount đầu áp màu mẫu hiện tại + finishTransition — người dùng đổi mẫu trước khi chunk 3D tải xong vẫn được áp màu.
Task 6: Ruling: không thêm "frameloop never khi tab ẩn" — trình duyệt đã tự dừng requestAnimationFrame ở tab ẩn; thêm PerformanceMonitor hạ dpr về 1 khi tụt FPS.
Task 6: Ruling: `isInAppBrowser` nhận Threads (Barcelona), Instagram, Facebook (FBAN/FBAV/FB_IAB), Zalo, Line; banner có "Chép link" (dự phòng execCommand khi Clipboard API bị chặn) và "Mở Chrome" (intent://) trên Android; có test với UA mẫu.
Task 6: Ruling: OG dùng `%VITE_SITE_URL%` (Vite tự cảnh báo khi thiếu — đã gỡ cảnh báo tự viết vì trùng); og.png chụp Hero 1200×630 bằng Playwright, ẩn thanh chọn mẫu (bị cắt nửa) khi chụp; thêm favicon.svg.
Task 6: (đang chờ) domain thật, nơi deploy, tài khoản Threads cho footer.
Chọn mẫu làm lại (plan 2026-12-04-chon-mau-lam-lai.md): Ruling: Vàng Mai nền #A30D22 (không phải #C8102E) vì trùng nền section Phong tục ngay trên; bỏ InkTransition, nền đổi bằng CSS 0.6s, màu sunburst chuyển mượt qua `@property`; tâm sunburst/watermark tính từ pose (`stageCenter`), không đo DOM; bao ló hai bên là mesh 3D neo `pick-prev`/`pick-next`; mobile bao tâm 38svh, chữ từ 64svh. complete (no commits, tests: 109/109, build ok, ảnh docs/screenshots/chon-mau-{desktop,mobile}-{1..4}.png, 0 lỗi console, 0px tràn ngang)

## Thiệp mở đầu + Bánh chưng (docs/plans/2026-12-04-thiep-mo-dau-banh-chung.md)
- Ruling: chỉ đổi font ở Splash, phần còn lại giữ Bricolage — người dùng chọn.
- Ruling: lỗi "VAN" là do leading 0.9 làm dấu chấm dưới rơi xuống dòng dưới, không phải thiếu subset; sửa bằng leading 1.3 + Be Vietnam Pro 900 — sai thì dấu vẫn lệch ở font khác.
- S1: complete (Be Vietnam Pro 900, leading 1.3, vạch vàng thành đường ghép mảnh do-dam/40 nằm dưới chữ; build OK, test 109/109, ảnh 1440/390 + 5 chuỗi dấu đã soát).
De envelope: Ruling: vẽ bezier trực tiếp trên ctx thay vì `new Path2D` — vitest chạy trong node không có Path2D; kết quả vẽ như nhau.
De envelope: Ruling: map màu ×4 (2048×4096) desktop / ×2 mobile; metalness/roughness và bao ló ×2 / ×1 để giới hạn bộ nhớ GPU; anisotropy 16 (three tự kẹp về max của máy).
De envelope: Ruling: tem dời về mép phải, 1/3 trên (W/2, H/6), bán kính 0.17, nhô nửa ra ngoài — ở mép phải tem buộc phải đè một đoạn dải khung cạnh, không đè chữ và khung trên; mẫu Dê ruột tem là đầu dê mini.
De envelope: Ruling: nền bao Dê `envelope` #18a497 → #3e9e92 (khớp swatch).
De envelope: complete (no commits, tests: npm test → 109/109 passed; npm run build → ok; ảnh docs/screenshots/de-*.png)
- S2: complete (leaf.js: drawLeaf/drawCrossSection/cutPieces/tetBands + 10 test; BanhChung.jsx variant chung|tet, cut damp; test 119/119, build OK, ảnh 3/4 nguyên + cắt đã soát).
- S2: Ruling: bánh chưng nguyên dùng 1 RoundedBox, khi cắt mới đổi sang 4 miếng — tránh rãnh ghép lộ khi bánh còn nguyên — sai thì chỉ tốn thêm 4 mesh ẩn.
- S2: Ruling: bánh tét "cắt" thành 4 khoanh tròn dọc thân — đề bài chỉ nói 4 miếng cho bánh chưng.
- S3: complete (splash/: Blossom, Tree Dao/Mai + 3 lì xì mini, Lantern, CoupletScroll, Shelf (mâm ngũ quả, hũ mứt, ấm trà, slot banh-chung/banh-tet cho S4), SplashScene parallax 3 lớp 0.2/0.5/1, 12 cánh rơi; layout.js + 5 test; test 124/124, build OK; ảnh 1440×900/700, 390×844/640 không chồng chữ).
- S3: Ruling: tiêu đề và nút Splash co theo svh (15svh, 19svh) — ở 1440×700 nội dung bị tràn sau khi tăng leading ở S1.
- S3: Ruling: ở 390×640, khung SVG của cành chạm góc khung dòng chữ trên cùng, nhưng hoa và cành nhìn không đè chữ — chấp nhận.
- S4: complete (SplashBanh.jsx canvas riêng lazy, three tách chunk chung với Stage; desktop 2 chưng chồng + 1 nghiêng + 1 tét, mobile 1 chưng; nút trong suốt cắt/ghép bánh + câu "Ăn miếng bánh chưng…" aria-live; BanhIcon SVG xoay làm fallback tải và fallback không WebGL; App Suspense fallback = BanhLoader; prop bounce sẵn cho S5; test 126/126, build OK, index 196.69 kB gzip).
- S4: Ruling: easter egg dùng <button> HTML trong suốt phủ lên bánh thay vì raycast R3F — bấm bằng bàn phím được và canvas để pointer-events none không chặn nút "Mở thiệp" — sai thì vùng bấm lệch nhẹ khỏi bánh ở cỡ màn hình lạ.
- S4: Ruling: chỉ cái bánh trên cùng của chồng (desktop) bị cắt — dễ thấy nhất.

## Tết trong từng khoảnh khắc (docs/plans/2026-12-04-tet-khoanh-khac.md)
- T1: Ruling: thay ảnh 10 (35156523, ảnh phim scan, mờ và vỡ nén JPEG ở 100%) bằng 35463298 "vibrant-lion-dance-during-vietnamese-lunar-new-year" của Tuấn Anh Nguyễn (Tết ở TP.HCM, 4682×3417, đầu lân nét) — sai thì đổi lại `src`/credit trong gallery.js rồi chạy lại script.
- T1: Ruling: 11 ảnh còn lại đạt (đúng Tết VN, cạnh dài ≥ 3000px). Ảnh 12 tên trên Pexels ghi "Hà Nội" nhưng cảnh trông như thành phố bên sông, nên alt không ghi tên thành phố — sai thì alt chỉ thiếu địa danh.
- T1: Ruling: Pexels chặn curl ở trang HTML (403), nhưng CDN ảnh tải được; tên tác giả lấy bằng agent web-fetch.
- T1: Ruling: viết lại 9 câu chú thích sau khi xem ảnh (01, 08, 12 giữ nguyên câu của spec); tiêu đề 02 là "VUÔNG TỪNG GÓC LÁ", vì ảnh là đôi tay gấp lá, không phải buộc lạt.
- T1: Ruling: ảnh gốc không đưa vào repo (nằm ở scratchpad); `public/gallery` nặng 12MB (72 file) — sai thì repo nặng thêm, có thể chuyển sang Git LFS.
- T1: complete (no commits, tests: npm test → 153/153 passed; AVIF 640 cả 12 ảnh = 535KB; crop đã soát bằng ảnh ghép)
Nhan li xi redesign: Ruling: cảnh đêm (sao, trăng, dây đèn lồng, mái ngói 2 lớp parallax, cửa sổ sáng) là HTML/SVG trong section, dùng lại `Lantern` SVG của màn mở đầu; võng dây nông (4→18) để đèn không đè tiêu đề.
Nhan li xi redesign: Ruling: cụm chấm vàng lạc = pháo hoa cũ (kem, drag 1.6 → gần như dừng rồi mờ); Sky không kẹt hạt. Pháo mới 3–5s (mobile 5–8s), nổ trong 12–45% chiều cao khung đầu, mở bao = 3 quả + pháo giấy. Sky dùng chung với màn mở đầu nên màn đó cũng bắn 3 quả khi mở.
Nhan li xi redesign: Ruling: khi `opened`, thiệp 3D không trượt ra nữa — thiệp HTML trượt lên tại vị trí bao (desktop) / trong luồng trên form (mobile), tránh hai thiệp chồng nhau.
Nhan li xi redesign: Ruling: chip Bạn thân dùng nhóm lời chúc mới `ban-be` (5 câu); tên tối đa 24 ký tự; ảnh tải về thêm bánh chưng + 2 cành hoa theo mẫu (Phúc nền vàng → đào, Mai nền đỏ → mai, Đào → đào, Dê → đào).
Nhan li xi redesign: complete (no commits, tests: npm test → 126/126 passed; npm run build → ok; ảnh docs/screenshots/lucky-*.png). Lưu ý: headless swiftshader sập ở mobile dpr 2 (màn mở đầu có canvas 3D riêng + texture bao 1024×2048) — chụp mobile ở dpr 1.
- S5: complete (Door rotateY ±100° quanh mép, 0.9s; đường ghép vàng nhu/70 2px dưới chữ; cây trượt ±75vw; câu đối/đèn lồng/kệ/cánh hoa mờ dần; bánh nảy rồi kệ mờ sau 0.7s; Sky bung pháo giấy + pháo hoa; overlay pointer-events none ngay khi mở, gỡ sau 1.9s; reduced motion: chỉ fade 0.4s, gỡ sau 0.45s; Playwright 1440/390/reduce: dialog gỡ, cuộn mở lại, nhạc phát; test 126/126, build OK).
- S5: Ruling: bỏ Environment trong SplashBanh, dùng ambient + directional + hemisphere — nhẹ hơn cho điện thoại; bánh hơi kém bóng.
- S5: Ruling: trang treo 20–40s trong headless SwiftShader là do Stage chính (đã thử tắt SplashBanh vẫn treo, tắt WebGL thì hết) — không phải lỗi S4/S5; script chụp giờ chờ rAF ổn định. Cần thử trên máy thật.
- T2: Ruling: nhãn giữ đánh số tự động "03 / TẾT TRONG TỪNG KHOẢNH KHẮC" (người dùng trả lời "okeyy" cho câu hỏi 03 hay 05) — sai thì chỉ cần ép số trong Section.
- T2: Ruling: thêm cờ `hold` trong poses; `useScrollTimeline` giữ bao lì xì đứng yên 85% chiều cao của section có `hold`, chỉ di chuyển ở 15% cuối — trước đó bao to dần đè lên ảnh trong suốt gallery dài 3339px. Sai thì bao chuyển sang Chọn mẫu hơi gấp.
- T2: Ruling: mobile đỗ bao lì xì ra ngoài khung (x 1.4) thay vì góc trên phải — ở 390px góc phải đè lên nhãn và góc ảnh. Desktop vẫn ở góc [2.9, 1.9, -0.5], sẽ soát lại ở Task 3.
- T2: Ruling: lưới tĩnh dùng grid-cols-2 (lg:grid-cols-3 cho desktop reduced-motion), ô chẵn lệch xuống 3rem; không dùng CSS columns vì sẽ đổi thứ tự đọc 01→12. Thẻ chữ chiếm 1 ô.
- T2: complete (no commits, tests: npm test → 156/156 passed; build ok; ảnh docs/screenshots/khoanh-khac-390-grid.png, 0 lỗi console, 0px tràn ngang)
- S6: complete (thẻ thứ 5 "Gói bánh chưng" kéo 2 cột, ô tròn đục bằng mask-image để thấy bánh 3D qua canvas, hover/focus thì bánh xoay (CustomsBanh, damp tốc độ, tắt khi reduced motion); tiêu đề "Năm phong tục…"; Đếm ngược: CandyTray nhận children, desktop 2 bánh hai bên khay, mobile 1 bánh trước khay; test 158/158, build OK, ảnh 1440/390 không lỗi console).
- S6: Ruling: bỏ mục bánh chưng trên ảnh chia sẻ — kế hoạch nhan-li-xi-dem-giao-thua đã làm (drawBanhChung trong share.js).
- S6: Ruling: thẻ bánh không kéo bao lì xì bay tới khi hover (khác 4 thẻ kia) — bao sẽ che bánh.
- T3: Ruling: chiều cao ảnh desktop giảm còn sm 30 / md 40 / lg 52 / xl 58vh (plan ghi 34/48/62/70) — ảnh xl cộng chú thích phải vừa khung pin ở màn cao 720px. Sai thì ảnh nhỏ hơn dự kiến.
- T3: Ruling: nhãn section được render bên trong khối pin (`showLabel={false}` + SectionLabel), để nhãn đứng yên cùng dải ảnh thay vì trôi lên che nội dung.
- T3: Ruling: ảnh polaroid ở desktop ẩn câu chú thích cho tới khi hover/focus, nên phần đáy trắng trống (giống ảnh polaroid thật); số và tên ảnh luôn hiện.
- T3: Ruling: bao lì xì đỗ ở desktop dời tới [3.15, 2.05, -0.5] — ở [2.9, 1.9] bao chạm góc ảnh 12.
- T3: Ruling: khi focus, đặt `scrollLeft = 0` cho khối pin — trình duyệt tự cuộn ngang khối overflow-hidden lúc focus, làm lệch dải ảnh.
- T3: Ghi chú: có một session Claude khác (968b366d…) chạy Playwright trên dự án cùng lúc, làm Chromium headless bị ngắt 3 lần; lần chạy thứ 4 thành công.
- T3: complete (no commits, tests: npm test → 158/158 passed; build ok; pin travel 6941px ở 1440; focus ảnh 10 → đếm 10, ảnh nằm giữa khung; resize 900px: gỡ pin, không còn spacer; vào #chon-mau bao đúng pose; 0 lỗi console, 0px tràn ngang; ảnh docs/screenshots/khoanh-khac-1440-{start,mid,end,focus,chonmau}.png, khoanh-khac-900-resize.png)
Envelope color fix: Ruling: bao 3D bị đèn chiếu trực tiếp làm cháy sáng (#d11f1f hiện thành #f0453c); giảm env 0.45 không đủ → nhân màu mặt bao `PAPER_TINT` #cacaca (đo lại ra #cb2b2e). Không đổi đèn chung của cảnh.
Envelope color fix: Ruling: bao ló (PeekEnvelopes) bỏ trong suốt 50% — trộn với nền vàng làm Dê thành xanh lá, Mai thành kem; dùng cùng PAPER_TINT/PAPER_ENV với bao chính.
- T4: Ruling: chặn cuộn nền bằng listener `wheel`/`touchmove` (passive: false) trên dialog + `data-lenis-prevent`, không dùng `overflow: hidden` trên html — ẩn thanh cuộn làm đổi bề rộng và kích hoạt ScrollTrigger refresh khi đang ghim. Sai thì bàn phím (PageDown/Space) vẫn cuộn được nền.
- T4: Ruling: con trỏ tùy biến (chấm vàng) nằm dưới lớp top-layer của `<dialog>`, nên trong lightbox dùng con trỏ hệ thống (CSS `html.custom-cursor dialog`).
- T4: Ruling: focus trả về ảnh đang xem lúc đóng (có thể khác ảnh đã bấm mở) — ở chế độ ghim, onFocus cuộn dải ảnh tới đúng ảnh đó.
- T4: Ruling: mobile đặt nút ←/→ ở đáy màn hình — ở 390px nút giữa màn che mép ảnh; vuốt là thao tác chính.
- T4: Ruling: ảnh lightbox mặc định 1280 webp, srcset tới 1920 với sizes 100vw; có link Pexels của ảnh cạnh tên tác giả.
- T4: complete (no commits, tests: npm test → 159/159 passed; build ok; Playwright: mở bằng Enter, wheel không cuộn nền (0px), ← từ 01 → 12, → → 02, vuốt trái/phải 01↔02, Esc đóng + focus về ảnh đang xem, 0 lỗi console; ảnh docs/screenshots/khoanh-khac-{1440,390}-lightbox.png)
Pick bg: Ruling: nền section Chọn mẫu theo màu bao — Đỏ Phúc nền đỏ đậm #8f0e19 (tia #a8121f, chữ kem), Vàng Mai nền vàng kem #fff6d6 (tia #ffd23f, chữ đen); giữ tương phản bao/nền ≥ 1.5. Hoa trên ảnh tải về đổi theo: Phúc → mai, Mai → đào.
- T5: Ruling: thư mục dự án chưa được git theo dõi (git root là ~), nên bản "trước" = bản sao hiện tại đã gỡ section gallery (App, sections.js, poses.js, Scene); cả hai bản build trong scratchpad và serve ở cổng riêng, vì có 2 session Claude khác đang sửa Splash/themes/patterns và build lại dist cùng lúc.
- T5: Ruling: Lighthouse 13.6 (Chromium 1255, SwiftShader), trung vị 3 lần: mobile 64 → 64, desktop 64 → 63 (cho phép tụt ≤ 5). TBT rất cao ở cả hai bản do WebGL chạy bằng phần mềm và máy đang chạy song song nhiều session — chỉ dùng để so sánh tương đối.
- T5: Ruling: byte ảnh ở đầu section: desktop 194KB (01-1280, 02-640, 03-640, 04-1280), mobile 522KB (12 ảnh 640, do Chrome lazy-load tải sớm trong lưới dài) — đều ≤ 1.5MB. Chrome tự tải sớm 4 ảnh desktop khi trang còn ở đầu (ngưỡng lazy-load ~2500–3000px) — không chặn.
- T5: Ruling: preload thêm đúng 2 link avif (01, 02) khi IntersectionObserver rootMargin 600px kích hoạt; ngắt observer ngay sau đó.
- Final: self-review (no subagent — người dùng chưa yêu cầu spawn agent, theo tiền lệ R6).
- Final: fixed bấm chuột vào ảnh ở mép làm dải ảnh nhảy (onFocus cuộn tới ảnh) — chỉ cuộn khi `:focus-visible`; Playwright: click chuột 0px, Esc/Tab vẫn cuộn tới ảnh, suite 159/159.
- Final: minor (deferred): đổi cỡ cửa sổ qua mốc 1024px sau khi trang đã tải → thời lượng tween của bao lì xì (tính từ offsetTop lúc mount) không cập nhật — lỗi có từ trước với mọi section, gallery dài làm lệch rõ hơn.
- Final: minor (deferred): khi lightbox mở, PageDown/Space vẫn cuộn nền.
- T5: complete (no commits, tests: npm test → 159/159 passed; build ok; ảnh nghiệm thu docs/screenshots/khoanh-khac-*.png; 0 lỗi console, 0px tràn ngang)

## Lịch · Mâm · Quẻ (docs/plans/2026-12-04-lich-mam-gieo-que.md)
- L1: Ruling: chấm HÔM NAY là một mục riêng chèn giữa hai mốc (`Math.ceil(todayPosition)`), dùng chung cho cả ngang lẫn dọc — không đặt theo tỉ lệ ngày chính xác trên đường kẻ.
- L1: Ruling: Tất niên và Giao thừa cùng ngày 5/2, nên hôm đó cả hai cùng là "SẮP TỚI". Ngày 6/2 mốc sắp tới là Mùng 1.
- L1: Ruling: thêm `src/lib/scroll.js` (`setLenis`/`scrollToY`) để tự cuộn bằng `lenis.scrollTo` — `window.scrollTo` sẽ bị Lenis ghi đè khi đang cuộn quán tính.
- L1: Ruling: tự cuộn dùng ScrollTrigger `start: 'top 40%'`, `once: true`, chỉ khi `upcomingIndex > 0`. Hôm nay (4/12/2026) mốc sắp tới là mốc đầu nên không cuộn.
- L1: Ruling: viền mốc "SẮP TỚI" là `border-4 border-nhu` (trong thẻ), không dùng outline — thẻ cá chép có mask khoét lỗ sẽ cắt mất outline và bóng cứng. Thẻ cá chép vì vậy không có bóng cứng (giống thẻ bánh ở Phong tục).
- L1: Ruling: test poses viết lại theo tên id (`at('phong-tuc')`, `flagged('open')`) thay cho index số, để chèn section sau không phải sửa số.
- L1: complete (no commits, tests: npm test → 165/165 passed; build ok; class tùy biến có trong dist CSS; chưa chụp ảnh — để Task 8)
- L2: Ruling: quỹ đạo cá tách thành hàm thuần `carpPose(t)` (`src/three/carp.js`, có test); đơn vị là pixel màn hình, component đổi sang đơn vị 3D mỗi khung hình → cá dài ~70px ở mọi cỡ màn hình, vừa lỗ khoét 83px.
- L2: Ruling: vòng 4.5s = hiện ra 0.3s, bơi lên 40px lượn chữ S (2s), vút lên 520px và thu nhỏ dần về 0 (1.2s, thay cho mờ dần — đỡ phải bật transparent cho mọi vật liệu), nghỉ 1.3s. Reduced motion: đứng yên nghiêng 0.35 rad, đuôi cố định.
- L2: Ruling: canvas 3D nằm dưới nội dung (z-10 < z-20), nên cá chỉ thấy qua lỗ khoét và khi đã bay lên khỏi mép trên thẻ.
- L2: complete (no commits, tests: npm test → 168/168 passed; build ok; chưa chụp ảnh — để Task 8)
- M3: Ruling: dữ liệu đổi dạng so với plan: `MAM = { bac: id[], nam: id[] }` + `FRUITS = { id: { name, meaning } }` (gọn hơn); thêm `clearMam()` cho nút "Bày lại".
- M3: Ruling: mâm 3D đặt tên `src/three/Mam.jsx` (plan ghi `three/FruitTray.jsx`) để khỏi trùng tên với `sections/FruitTray.jsx`.
- M3: Ruling: cỡ mâm 3D tính theo bề rộng vùng `data-anchor="mam-ngu-qua"` mỗi khung hình (đường kính ≈ 96% vùng), nghiêng 0.55 rad. 5 ô: giữa → sau trái → sau phải → trước trái → trước phải, theo thứ tự bày.
- M3: Ruling: kéo thả chỉ cho chuột/bút; cảm ứng chỉ bấm (không chặn cuộn). Thả hợp lệ = điểm thả nằm trong vòng tròn của vùng mâm (so `getBoundingClientRect`), không raycast. Sau khi kéo thì chặn cú click đi kèm, để thả ngoài mâm không vô tình bày quả.
- M3: Ruling: icon quả là chuỗi SVG (`fruitIcons.js`), dùng làm `<img src=data:…>` ở khay/thẻ và sẽ vẽ vào ảnh tải về ở Task 4. Đã render thử 10 icon bằng Quick Look (không mở trình duyệt): chuối và phật thủ vẽ lại một lần cho rõ hình.
- M3: Ruling: bao lì xì ở section mâm đỗ cùng chỗ với gallery (góc trên phải, không hold), nên đi từ gallery sang mâm bao đứng yên.
- M3: complete (no commits, tests: npm test → 172/172 passed; build ok; chưa chụp ảnh — để Task 8)
- M4: Ruling: `Sky` thêm prop `ambient` (mặc định true, giữ nguyên hành vi ở Nhận lì xì). Section mâm dùng `ambient={false}`: không bắn pháo hoa liên tục khi section trong khung nhìn, lúc đủ quả chỉ bắn pháo giấy (không kèm 3 quả pháo hoa).
- M4: Ruling: ảnh mâm tạo sẵn ngay khi đủ 5 quả (giống ảnh lì xì), hiện ảnh nhỏ xem trước + link "Tải ảnh mâm" (`mam-ngu-qua-{bac|nam}.png`). Ảnh: nền mai, tiêu đề 2 dòng, mâm đỏ viền nhũ nhìn từ trên, 5 icon quả theo thứ tự bày, 5 dòng "Tên: ý nghĩa", chân "Lộc Đinh Mùi · Tết 2027".
- M4: complete (no commits, tests: npm test → 173/173 passed; build ok; ảnh tải về chưa xem được — để Task 8)
- Q5: Ruling: 24 quẻ phân bổ Đại Cát 4 / Thượng Cát 5 / Trung Cát 5 / Tiểu Cát 5 / Bình An 5. Test chặn các từ xấu (hung, xấu, họa, tai, ương, xui, rủi), câu thơ đúng 6/8 tiếng, lời khuyên ≤ 14 từ, tên và vật may mắn không trùng.
- Q5: Ruling: luật bằng trắc (6:2B 4T 6B; 8:2B 4T 6B 8B, 6 và 8 khác ngang/huyền) và vần (tiếng 6 ↔ tiếng 6) soát bằng script ở scratchpad, không đưa vào repo. Còn quẻ 1 "xuân/phần" là vần thông ân/uân — giữ. Sửa quẻ 13 ("nuôi tằm đầy nong") và 21 ("ngóng trông một người") vì vần lệch.
- Q5: Ruling: `drawQue(rng, lastId)` bốc trong 23 quẻ còn lại, không bao giờ ra lại quẻ vừa gieo.
- Q5: complete (no commits, tests: npm test → 178/178 passed; chờ người dùng đọc duyệt 24 quẻ)

## Ảnh Lịch Tết (docs/plans/2026-12-04-lich-tet-anh.md)
- A1: Ruling: ảnh thay icon SVG ở 7 mốc; mốc 1 giữ ô cá chép (3D/SVG) đặt tuyệt đối góc trên phải ảnh, trùng tâm lỗ khoét cũ. File ảnh dùng chung `public/gallery/` với tiền tố `lich-` để tái dùng `srcSet`.
- A1: Ruling: desktop ghim, khung ảnh cao `min(20rem,36svh)` + `object-position` theo từng ảnh; mobile đúng 4:5.
- A1: complete (no commits, tests: npm test → 187/187 passed; build ok; 48 file ảnh lich-* trong dist; chưa chụp ảnh nghiệm thu)
- A2: xoá 7 icon SVG không dùng (giữ CaChep) và CSS lich-khoi/lich-phao (tests: 187/187; build ok)
- Q6: Ruling: nhận lắc bằng độ chênh gia tốc giữa 2 lần đo liên tiếp (`accelerationIncludingGravity`, ngưỡng 15 m/s², nghỉ 1.5s) — không bị trọng lực làm sai như so độ lớn tuyệt đối. Chỉ nghe `devicemotion` khi section trong khung nhìn và máy có `pointer: coarse`; iOS hiện nút "Bật lắc điện thoại để gieo" để xin quyền trong một cú chạm.
- Q6: Ruling: cả vùng ống xăm + nhãn "Bấm để gieo" là một `<button>` (cao 18–20rem), bấm trong lúc đang lắc bị bỏ qua. Thẻ quẻ hiện sau 1.3s (= lắc 0.9s + que trồi 0.45s); reduced motion: hiện ngay, không rung máy.
- Q6: Ruling: nút "Tải quẻ về" để Task 7 theo plan; Task 6 chỉ có "Gieo lại". Không có tiếng "ting" (người dùng bỏ).
- Q6: Ruling: giấy dó = `.giay-do` (nền #f3e7cc + 2 lớp vân `feTurbulence` sợi dọc/hạt mịn + mask SVG `feDisplacementMap` làm mép xơ, đã render thử bằng Quick Look); bóng đổ dùng `drop-shadow` ở lớp bọc vì mask cắt mất box-shadow. Chữ thư pháp = Dancing Script 700 (font chỉ cài bản 700).
- Q6: Ghi chú: có phiên khác đang làm plan `2026-12-04-lich-tet-anh.md` (ảnh cho 8 mốc, xóa icon + CSS lich-khoi/lich-phao). Task 6 không đụng các file đó; `index.css` chỉ nối thêm ở cuối.
- Q6: complete (no commits, tests: npm test → 190/190 passed (gồm test của phiên ảnh Lịch Tết); build ok; chưa chụp ảnh — để Task 8)
- A3: thẻ mốc cao bằng nhau khi ghim (ol items-stretch, li flex-col, article flex-1); thêm dây treo vàng từ chấm mốc xuống lỗ xỏ dây trên thẻ (dọc trên desktop ghim, ngang trên mobile) (tests: 190/190; build ok)
- A4: thẻ mốc đung đưa nhẹ quanh chấm treo (±0.8°, 5.2s, lệch pha 1.3s/thẻ), chỉ desktop + motion-safe; dây xoay cùng thẻ (tests: 190/190; build ok)
- Q7: Ruling: ảnh quẻ vẽ canvas 1080×1350: nền gỗ trầm + quầng sáng, tờ giấy dó 900×1170 mép xơ (đường răng cưa ngẫu nhiên, seed theo số quẻ nên cùng quẻ luôn ra cùng ảnh), 420 nét sợi + 900 hạt, chữ Dancing Script (đợi `document.fonts.load` đúng chữ của quẻ), 3 dòng lời khuyên + vật may mắn, dấu đỏ 150px ở góc dưới phải, chân "Quẻ chỉ để vui đầu năm · Lộc Đinh Mùi".
- Q7: Ruling: ảnh tạo sẵn ngay khi thẻ hiện; nút "Tải quẻ về" là link tải `que-{id}-{slug tên}.png`, trong lúc tạo hiện "Đang tạo ảnh…".
- Q7: Ruling: trường hợp chữ dài nhất (tên 2 dòng, câu 8 xuống 2 dòng, lời khuyên đều 2 dòng) dòng lời khuyên cuối có thể chạm mép trên con dấu ở bên phải — giống dấu đóng đè lên chữ, chấp nhận; soát lại bằng ảnh ở Task 8.
- Q7: complete (no commits, tests: npm test → 190/190 passed; build ok; ảnh chưa xem — để Task 8)
- A5: lắc rõ hơn: ±1.4°, 4.2s
- N8: Người dùng góp ý giữa task "màu xanh background đậm quá": nền Lịch Tết #1f4d2b → #3f7a4c (sáng nhất còn giữ chữ kem đạt AA ≥ 4.5, test contrast vẫn pass). Chấm mốc trong LunarCalendar đổi `bg-[#1f4d2b]` → `bg-theme` để tự theo màu nền.
- N8: Ruling sửa sau khi chụp: (1) bật `hold` cho pose mâm và quẻ — trước đó bao lì xì bắt đầu bay sang pose kế khi mới cuộn giữa section, đè lên khay quả / lấp ló sau thẻ quẻ; (2) nút "Bật lắc điện thoại" chỉ hiện khi `pointer: coarse` — Chromium desktop cũng có `DeviceMotionEvent.requestPermission`; (3) nải chuối 3D làm lại thành 5 cung ¼ vòng xòe quạt ±1.1 rad có đầu sẫm (bản cũ thành khối chữ W); (4) cá chép nghỉ 0.4s thay 1.3s (vòng 3.6s) — lỗ khoét trống gần nửa thời gian trông lạ.
- N8: Kiểm: NFC toàn bộ file mới OK; vùng chạm ở 390px: mọi nút của 3 section ≥ 44px, chỉ còn link tên tác giả ảnh trong Lịch Tết (của plan ảnh, link nội dòng — WCAG 2.5.8 miễn); 0px tràn ngang ở 1440/390/390-reduce; lỗi console duy nhất là 404 `/_vercel/insights/script.js` (chỉ có khi deploy Vercel, có từ trước).
- N8: Kiểm hành vi: kéo thả chuột vào mâm → 1/5, thả ngoài → vẫn 1/5; bấm/tap đủ 5 → 5/5; tải `mam-ngu-qua-bac.png` và `que-15-canh-kho-nhu-la.png` đúng 1080×1350; giả giờ 7/2/2027 (dời `Date.now`, không dùng `page.clock.setFixedTime` vì làm đứng GSAP/Lenis): HÔM NAY · 7/2, SẮP TỚI = Mùng 2, tự cuộn chạy khi vào section (bị thao tác lăn chuột của người dùng giành lại — đúng ý), nút "Tới hôm nay" đưa Mùng 2 vào giữa khung.
- N8: complete (no commits, tests: npm test → 191/191 passed — phiên khác vừa sửa splash/layout.test.js nên giảm 1; build ok; ảnh docs/screenshots/{lich-tet,mam-ngu-qua,gieo-que}-{1440,390,390-reduce}*.png, lich-tet-1440-toi-hom-nay.png, mam-ngu-qua-download.png, que-download.png)

## Phong tục bento ảnh thật (yêu cầu trực tiếp, không có file plan)
- Ruling: Pexels/Unsplash không có mâm ngũ quả Việt Nam. Bản đầu dùng ảnh chụp mâm 3D, người dùng không chịu → thay bằng ảnh thật public domain trên Wikimedia Commons ("Mâm ngũ quả cúng giao thừa Tết Đinh Dậu 2017 tại Đông Hà", Phương Huy): đu đủ, mãng cầu, dừa, xoài, táo, quýt. Bỏ ảnh tạm của Lylah To; dòng nguồn: "… / Pexels · Phương Huy / Wikimedia Commons".
- Xoá section Hỏi đáp theo yêu cầu (Faq.jsx, sections.js, App.jsx, pose bao lì xì + mobileY, test).
- Ruling: ảnh `public/gallery/phong-tuc-*` sinh bằng `node scripts/gallery-images.mjs <dir> customs` → `src/data/customs-images.json`; dữ liệu và credit ở `src/data/customs.js`.
- Ruling: lưới 12 cột + cột trái sticky từ `lg` (≥1024px); 768–1023px tiêu đề ở trên, bento 3 cột; <768px bánh chưng full-width + lưới 2 cột, mẹo vui hiện dưới mô tả.
- Ruling: bỏ cành đào 3D `customs-dao` và hiệu ứng bao lì xì 3D bay theo thẻ khi hover (canvas nằm dưới thẻ ảnh nên chỉ ló qua khe 16px). Bánh chưng 3D chuyển sang cột trái, xoay chậm liên tục, nhanh hơn khi hover hoặc khi bấm "Xem bánh chưng 3D". Xoá `components/icons.jsx` (không còn ai dùng).
- Ruling: Lightbox thêm props `images`, `label`, `children` (gallery giữ nguyên hành vi).
- complete (no commits, tests: npm test → 195/195 passed; build ok; 0 lỗi console, không tràn ngang; ảnh docs/screenshots/phong-tuc-*.png)

## Mâm ngũ quả trưng bày (docs/plans/2026-12-04-mam-ngu-qua-trung-bay.md)
- T1: Ruling: 6 hotspot (bưởi, dưa hấu, phật thủ, táo, ớt, quất) — soát bằng ảnh lưới 10% + ảnh cắt phóng to + vẽ chấm thử lên ảnh. Không chú thích nho, chuối xanh, dứa, dâu.
- T1: Ruling: nền section `#4a0a0d` (mép), quầng `#7a0f14` đặt sau ảnh, để sóng của section trước liền màu với mép trên.
- T1: Ruling: thẻ chú thích hai bên chỉ hiện từ 1024px (dưới đó chạm chấm → bottom sheet); câu đối dọc chỉ từ 1280px, dưới đó là 1 dòng câu đối ngang — 1024–1279 không đủ chỗ cho cả câu đối lẫn thẻ.
- T1: Ruling: phóng nhẹ = lớp ảnh thứ hai scale 1.3 quanh quả, cắt `clip-path: circle(13%)` + vòng sáng cùng bán kính.
- T1: Gỡ: `sections/FruitTray.jsx`, `three/Mam.jsx` (cả hai chưa từng được git theo dõi), state mâm trong store + test, `renderMamImage`/`fruitSlots` trong share.js + test, keyframes `mam-card`. Giữ `three/Fruits.jsx`/`Platter.jsx` (CandyTray còn dùng) và prop `ambient` của Sky.
- T1: complete (no commits, tests: npm test → 196/196 passed; build ok; 6 file ảnh mam-ngu-qua-* trong dist; class tùy biến có trong dist CSS; chưa chụp ảnh — để Task 2)
- T2: Ruling: build + preview riêng ở scratchpad (cổng 4391, `--bypass-lock`) vì phiên khác đang giữ preview `dist/` ở 4179.
- T2: Sửa sau khi chụp: (1) nến đè thẻ Táo/Quất → dời xuống dưới hai góc khay; (2) thẻ Ý nghĩa trống phía dưới → thẻ flex-col, hàng chấm ngũ hành `mt-auto`; (3) chạm chấm trên mobile không mở sheet — `mouseleave` giả sau cú chạm xoá trạng thái → chỉ đóng khi `pointerType === 'mouse'`; (4) câu đối ngang mobile ngắt giữa câu → mỗi vế một dòng (từ 640px một dòng có dấu ·); (5) cành cây mobile nhỏ lại; (6) sheet tự đóng khi cuộn ra khỏi section (ScrollTrigger onLeave/onLeaveBack).
- T2: Ghi chú: ảnh chụp cả section (cao hơn khung nhìn) làm Chromium đổi kích thước tạm → timeline 3D lệch, bao lì xì hiện to giữa ảnh. Chỉ là hiện tượng khi chụp; ảnh khung nhìn thật thì bao đỗ đúng góc trên phải. Vì vậy ảnh `-full` chụp sau cùng.
- T2: complete (no commits, tests: npm test → 196/196 passed; build ok; 0px tràn ngang ở 1440/1024/390/390-reduce; lỗi console duy nhất là 404 `/_vercel/insights` có từ trước; ảnh docs/screenshots/mam-ngu-qua-{1440,1024,390,390-reduce}{,-hotspot,-full}.png)
