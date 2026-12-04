# Vẽ lại họa tiết dê trên bao "Dê Đinh Mùi"

Spec: yêu cầu người dùng 2026-12-04 (sừng dê cong ra sau, râu giọt nước, tô màu khối + viền nâu, vòng tròn kem, texture nét, tem không che chữ).

## Quyết định
- Toạ độ vẽ giữ hệ logic 512×1024 (`TEX_W/TEX_H`), canvas thật nhân hệ số: desktop ×4 (2048×4096) cho map màu, ×2 cho metalness/roughness và bao "ló" (PeekEnvelopes); mobile ×2 / ×1.
- Không dùng `new Path2D` — vitest chạy trong node (không có Path2D) với ctx giả; vẽ bezier trực tiếp trên ctx cho cùng kết quả.
- `texture.anisotropy = 16`: three tự kẹp về `capabilities.getMaxAnisotropy()`, khỏi phải truyền `gl`. Mipmap + LinearMipmapLinear là mặc định của CanvasTexture.
- Màu theo mode: color = màu thật; metal = chỉ sừng, khung, chữ sáng (nổi bump); rough = sừng/chữ bóng hơn.
- Nền bao Dê đổi `envelope` → `#3E9E92`.
- Tem: dời xuống cạnh phải, 1/3 trên (y = 0.33), nhô nửa ra ngoài mép; tem ở mép phải bắt buộc đè dải khung cạnh — không đè chữ "CUNG CHÚC TÂN XUÂN" và đường khung trên. Ruột tem mẫu Dê = đầu dê mini.

## Bước
1. `patterns.js`: viết lại `de()` (vòng tròn kem, thân ngồi ôm bao lì xì, đầu dê tách hàm `goatHead` dùng chung cho tem, mai + cỏ quanh vòng, chữ Vui có bóng); `drawSticker(ctx, size, theme)`.
2. `textures.js`: canvas theo hệ số phân giải, repaint theo kích thước ảnh thật, anisotropy.
3. `Sticker.jsx`/`Envelope.jsx`: truyền theme cho tem, đổi vị trí tem.
4. `themes.js`: màu nền bao Dê.
5. Kiểm: `npm test`, `npm run build`, chụp headless mặt bao Dê 1440px + crop phóng 200%.
