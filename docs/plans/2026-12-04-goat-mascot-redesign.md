# Làm lại linh vật dê Đinh Mùi

Spec: yêu cầu người dùng 2026-12-04 (chibi/vinyl, đầu : thân ≈ 1.2 : 1, sừng nhũ, mắt bóng có điểm sáng, râu, khăn đỏ + đồng xu).

## Ràng buộc kiến trúc
- Một Canvas fixed toàn màn hình, camera chung `[0,0,6] fov 35`; vật thể neo theo `data-anchor` qua `useAnchor`.
- Vì vậy KHÔNG dùng `<Bounds>` (nó di chuyển camera chung, kéo theo bao lì xì, đèn lồng…). Thay bằng: tự kẹp vị trí + thu scale của group dê theo nửa khung nhìn tại độ sâu của dê, lề 1.2 × nửa kích thước dê.
- KHÔNG dùng `<Environment preset="apartment">`: nó thay `scene.environment` của cả trang (bao lì xì đang dùng Lightformer riêng) và tải HDR từ CDN ngoài. Thay bằng key light ấm trước-trái + rim light sau lưng là pointLight có `distance` gắn theo dê, `envMapIntensity` thấp trên vật liệu.

## Bước
1. `src/three/Goat.jsx` viết lại: geometry theo spec, vật liệu, ContactShadows, chuyển động (thở, chớp mắt, đầu theo chuột ±20°, thân xoay 3/4 về phía chuột, hover nhảy + vẫy tai, click lắc đầu + bung 6 xu), reduced-motion chỉ chớp mắt, kẹp khung.
2. `src/three/Scene.jsx`: mount dê cả trên mobile, truyền `mobile` (scale nhỏ hơn).
3. `src/sections/YearOfGoat.jsx`: neo dê trên mobile thành khối h-60 cuối section (sau 3 con số); desktop giữ absolute góc phải.
4. Kiểm: `npm test`, `npm run build`, chụp headless (playwright swiftshader) 1440 và 390, chuột ở xa (3/4) và chuột ngay trước dê (chính diện) → `docs/screenshots/goat-*.png`.
