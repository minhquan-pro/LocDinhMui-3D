# Thiệp mở đầu + Bánh chưng — Kế hoạch

**Mục tiêu:** Thiết kế lại Splash (`src/components/Splash.jsx`) thành khung tranh Tết có cây đào, cây mai, đèn lồng, câu đối và kệ đồ Tết, với hiệu ứng mở hai cánh thiệp. Thêm component 3D `<BanhChung />` dùng lại ở nhiều nơi trên trang.

**Nguồn yêu cầu:** brief "Thiết kế lại màn hình mở đầu…" (mục 0–6), dán trong hội thoại ngày 2026-12-04.

## Ràng buộc chung
- Không thêm comment vào code. Không commit nếu bạn chưa đồng ý. Chữ và nút luôn nằm trên mọi đường kẻ và hình vẽ.
- Vùng giữa màn hình rộng khoảng 50% bề ngang phải để trống, không có cây hay đồ vật.
- Bật `prefers-reduced-motion` thì chỉ dùng hiệu ứng mờ dần (fade), không xoay hay trượt.
- Màu lá dong từ #2F6B2F đến #4E8B3A. Lạt tre màu #E9DDB5. Vỏ lá có roughness 0.6. Bánh chưng có tỉ lệ 1 : 0.45 : 1.
- Câu đối: "Xuân an khang đức tài như ý" / "Năm thịnh vượng phúc lộc đầy nhà".
- Câu easter egg: "Ăn miếng bánh chưng, cả năm no đủ!".
- Phải hiển thị đúng dấu các chữ: VẠN SỰ NHƯ Ý, AN KHANG THỊNH VƯỢNG, PHÁT TÀI, ĐỎ PHÚC, HỒNG ĐÀO.

## Điểm cần soát kỹ
1. Màn hình thấp như 1440×700 hoặc 390×640: cây và kệ không được đè lên chữ và nút "Mở thiệp".
2. Bấm "Mở thiệp" liên tục nhiều lần, hoặc bấm trước khi 3D tải xong: không lỗi, thiệp vẫn mở.
3. Không có WebGL: bánh chưng phải hiện bằng ảnh SVG thay thế, trang không vỡ.
4. Mỗi canvas 3D tạo thêm một WebGL context. Phải giải phóng context của Splash khi Splash biến mất.
5. Phải giữ khung hình ổn định khi có thêm 3 bánh 3D trong canvas chính trên điện thoại.

---

### S1: Sửa font và bỏ vạch vàng (mục 0)
- Thêm `@fontsource/be-vietnam-pro/800.css` và `900.css`, có sẵn subset tiếng Việt. Dùng cho tiêu đề Splash bằng một class mới `font-black-vn`.
- Bỏ `border-r-4` và `border-l-4` trên hai cánh thiệp. Chỗ hai cánh gặp nhau sẽ thành đường ghép mảnh, nằm ở lớp z dưới chữ.
- Vẫn giữ Bricolage cho phần còn lại của trang, nếu bạn chọn như vậy (xem câu hỏi bên dưới).
- Kiểm tra: dùng Playwright chụp riêng 5 chuỗi chữ cần kiểm ở trên, và chụp Splash ở 1440px và 390px.

### S2: `<BanhChung variant cut />` (mục 4)
- `src/three/leaf.js` gồm:
  - `drawLeaf(ctx, w, h, rng)`: vẽ gradient lá, gân lá chạy chéo và vệt sáng.
  - `cutPieces(cut)`: trả về vị trí và góc xoay của 4 miếng bánh. Khi `cut=false` các miếng nằm sát nhau, khi `cut=true` chúng tách ra.
  - `tetBands(n)`: trả về vị trí các vòng lạt quanh bánh tét.
  - Ba hàm này đều là hàm thuần, có test.
- `src/three/BanhChung.jsx` gồm:
  - Bánh chưng: 4 miếng hình RoundedBox. Lát cắt bên trong có 3 lớp: nếp màu ngà, đậu xanh màu vàng, thịt màu hồng.
  - Bốn dải lạt mỏng buộc chữ thập trên mặt bánh, có nút thắt.
  - Bánh tét: dạng hình trụ, có 6 vòng lạt.
  - Chuyển trạng thái cắt hoặc liền dùng damp, không dùng GSAP.

### S3: Cảnh SVG của Splash (mục 1, 3)
- `src/components/splash/` gồm các thành phần:
  - Cây: `DaoTree` (hoa 5 cánh màu hồng và nụ) và `MaiTree` (hoa 5 cánh màu vàng, nhụy cam, có 3 bao lì xì mini đung đưa).
  - Trang trí: `Lantern`, `CoupletScroll` (chữ dọc, mỗi từ một dòng).
  - Kệ: `Shelf` gồm mâm ngũ quả, hũ mứt, ấm trà và chỗ trống để đặt bánh.
  - `Blossom` là component hoa dùng lặp lại, xoay và co giãn ngẫu nhiên theo một seed cố định.
- Parallax theo chuột chia 3 lớp, hệ số 0.2, 0.5 và 1. Chỉ bật khi dùng chuột và không bật giảm chuyển động.
- Hai tông đỏ của sunburst trong Splash được đưa lại gần nhau hơn.
- Trên mobile:
  - Cây chỉ còn cành ló ra từ hai góc trên.
  - Ẩn câu đối.
  - Còn đúng một bánh chưng đặt dưới nút.
- Cánh hoa rơi: tối đa 12 cánh, làm bằng CSS keyframes.

### S4: Bánh 3D trong Splash và màn hình tải (mục 3, 5)
- `SplashBanh.jsx` là một canvas nhỏ riêng ở chân màn hình, tải lười qua `lazy`. Thư viện three được tách thành chunk dùng chung với `Stage`.
  - Desktop: 2 bánh chưng chồng lên nhau và 1 bánh đứng nghiêng bên trái nút, 1 bánh tét bên phải.
  - Mobile: 1 bánh.
- Màn hình tải hiện ra khi 3D chưa sẵn sàng. Mình đề xuất dùng một SVG bánh chưng xoay chậm bằng CSS, vì 3D chưa tải được thì không thể hiển thị bánh 3D.
- Easter egg: bấm vào bánh thì đổi `cut`, hiện hoặc ẩn câu "Ăn miếng bánh chưng, cả năm no đủ!" (có `aria-live`).
- Khi Splash biến mất thì gỡ canvas nhỏ đi để giải phóng context.

### S5: Hiệu ứng "Mở thiệp" (mục 2)
- Hai cánh thiệp có `perspective`. Cánh trái xoay `rotateY(-100deg)` quanh mép trái, cánh phải xoay `rotateY(100deg)` quanh mép phải, trong 900ms.
- Cùng lúc đó:
  - Cây trượt ra ngoài màn hình.
  - Bánh nảy lên (đặt cờ `bounce`).
  - Bắn pháo giấy bằng `Sky` có sẵn.
  - Bật nhạc: `MusicToggle` đã tự phát khi người dùng chạm lần đầu. Mình sẽ chỉ kiểm tra lại là cú bấm "Mở thiệp" cũng kích hoạt được nhạc.
- Bật giảm chuyển động thì dùng một cú fade 400ms.

### S6: Bánh chưng ở các phần khác (mục 5)
- **Phong tục:**
  - Thêm thẻ thứ 5 "Gói bánh chưng": một câu về sự tích Lang Liêu, kèm mẹo "Cắt bánh bằng lạt mới chuẩn vị".
  - Lưới hiện tại là 2×2, nên thẻ thứ 5 sẽ nằm ngang, kéo dài hết 2 cột.
  - Có anchor `customs-banh`. Khi hover thì bánh 3D xoay, bánh nằm trong canvas chính.
- **Đếm ngược:** 2 bánh chưng đặt cạnh khay mứt `CandyTray`, cũng dùng anchor. Trên mobile chỉ còn 1 bánh.
- **Ảnh chia sẻ:** thêm `drawBanhIcon(ctx, x, y, size)` vẽ bánh 2D ở góc thiệp, có test.

### S7: Nghiệm thu (mục 6)
- Dùng Playwright chụp các ảnh sau vào `docs/screenshots/`:
  - Splash trước và sau khi mở, ở 1440px và 390px.
  - Bánh chưng ở góc 3/4.
  - Bánh đã cắt.
  - Thẻ "Gói bánh chưng".
- Kiểm tra tự động:
  - Khung chữ chính không giao với khung của cây, kệ hay bánh.
  - Không có lỗi trong console.
  - Không có thanh cuộn ngang.
- Chạy `npm test` và `npm run build` để chắc mọi thứ vẫn chạy.
