# Lộc Đinh Mùi — landing page 3D Tết 2027

Trang tĩnh (Vite + React + React Three Fiber). Không có backend: tên người nhận chỉ xử lý trên trình duyệt.

## Chạy

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest
```

## Build để đăng

`VITE_SITE_URL` là domain thật, không có dấu `/` ở cuối. Biến này dùng cho thẻ Open Graph (`og:image`, `og:url`), thiếu nó thì link dán lên Threads/Facebook không có ảnh xem trước.

```bash
VITE_SITE_URL=https://ten-mien-cua-ban.vn npm run build   # ra thư mục dist/
```

`dist/` là file tĩnh, host ở đâu cũng được (Vercel, S3 + CloudFront, Netlify...).

## Ảnh xem trước

`public/og.png` (1200×630) chụp từ Hero. Đổi giao diện Hero thì chụp lại ảnh này.

## Kế hoạch

- `docs/plans/` — plan và nhật ký quyết định.
- `docs/screenshots/` — ảnh nghiệm thu desktop 1440px và mobile 390px.
