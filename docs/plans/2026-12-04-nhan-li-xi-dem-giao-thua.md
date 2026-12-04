# Thiết kế lại section "04 / Nhận lì xì" — Đêm giao thừa

Spec: yêu cầu người dùng 2026-12-04 (cảnh đêm lấp nền, 2 cột, form có chip + xem trước, trình tự mở bao, mobile).

## Quyết định
- Cảnh nền là HTML/CSS/SVG trong section (z-0, dưới canvas 3D z-10): gradient, sao, trăng non, dây đèn lồng SVG đung đưa CSS, mái ngói 2 lớp SVG parallax bằng gsap ScrollTrigger (theo mẫu ScrollColorText), cửa sổ sáng dần. Không thêm vật thể 3D.
- Pháo hoa dùng lại `Sky`/`particles.js`: khoảng bắn ngẫu nhiên 3–5s (mobile 5–8s), nổ ở 12–45% chiều cao (trên mái), màu vàng/đỏ/hồng, drag thấp hơn để không thành cụm chấm đứng gần như yên. Mở bao = 3 quả + pháo giấy.
- Cụm chấm lạc bên trái: là quả pháo hoa cũ (màu kem, drag 1.6 → gần như dừng rồi mờ dần ~1s). Vòng lặp Sky xoá canvas mỗi khung và dừng khi hết hạt, không có hạt kẹt. Sửa bằng pháo hoa mới.
- Lá rơi: khi section này chiếm ≥ 50% màn hình, Petals đổi sang màu mai/đào xen kẽ và chỉ giữ 40% số cánh.
- Bao 3D: pose desktop ở cột trái, scale 1.13 (~60vh), xoay Y −20°, nghiêng 15°, hiện tem. Mobile: giữa, phần trên 40vh. Đế sáng vàng = div radial-gradient đặt theo `stageCenter` (chỉ desktop, vì mobile cuộn lệch).
- Thiệp chúc sau khi mở: HTML (framer-motion) trượt lên tại vị trí bao trên desktop; trên mobile nằm trong luồng, trên form.
- Chip người nhận → nhóm lời chúc: Bố mẹ/Ông bà → gia-dinh, Người yêu → tinh-yeu, Sếp/Đồng nghiệp → cong-viec, Bạn thân → nhóm mới `ban-be` (5 lời chúc mới). Không chọn chip → nhóm của mẫu bao như cũ.
- Tên tối đa 24 ký tự (`cleanName` + `maxLength`).
- Xem trước: mini ảnh 4:5 (nền pickBg, "Lì xì cho:", tên gõ tới đâu hiện tới đó, bao vẽ bằng `drawPattern`, bánh chưng góc). Ảnh tải về thêm bánh chưng cùng vị trí cho khớp.
- "Ting": WebAudio (không thêm file), chỉ kêu khi `<audio>` nhạc nền đang phát.
- Rung bao 0.4s (`SHAKE_MS` 700 → 400). Reduced-motion: Sky đã tắt hẳn (không pháo), MotionConfig bỏ transform → thiệp chỉ fade.

## Bước
1. `particles.js` + test: lịch bắn 3–5s, vùng nổ, màu, `spawnShow` 3 quả.
2. `Sky.jsx`: nhận `mobile`, burst = 3 quả + pháo giấy.
3. `NightScene.jsx` mới + CSS keyframes (twinkle, swing, lightup) trong `index.css`.
4. `poses.js` + test: pose mục 4; `stageCenter` trả thêm `unit` (svh / đơn vị thế giới).
5. `Petals.jsx`: màu mai/đào + thưa trong section.
6. `themes.js` + test: nhóm `ban-be`; `share.js` + test: 24 ký tự, bánh chưng.
7. `LuckyMoney.jsx`: bố cục 2 cột, nhãn sát tiêu đề, thanh 3 bước, chip, form màu theo mẫu, xem trước, thiệp, 3 nút, ting.
8. Kiểm: `npm test`, `npm run build`, chụp headless 1440 + 390 (trước và sau khi mở bao).
