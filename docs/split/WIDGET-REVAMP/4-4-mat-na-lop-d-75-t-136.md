---
doc: WIDGET-REVAMP.md
doc_title: "Tu sửa widget và mở rộng sáng tạo (đợt 2026-11-26)"
section: "4.4 Mặt nạ lớp (D-75, T-136)"
path: "4. Sáng tạo tự do: Hình, Bút, Gắn nhạc nhanh (D-74) > 4.4 Mặt nạ lớp (D-75, T-136)"
chunk: 4-4-mat-na-lop-d-75-t-136.md
source_lines: 149-159
source_sha1: 43d1a5d710
ids: [D-75, WARN_MATTE_]
---
### 4.4 Mặt nạ lớp (D-75, T-136)

**Đã làm 2026-11-29** (`matte.ts`, `layoutFrame` gắn bản dựng của lớp mặt nạ vào lớp dùng nó, `renderFrame` vẽ qua hai canvas phụ do `RenderTarget.scratch` cấp; lược đồ 0.11.0). Ô **Mặt nạ** và **Kiểu mặt nạ** ở mục Sắp xếp (cạnh Hoà trộn, không ở Biến đổi); kéo dây trên Timeline chưa làm. Lớp mặt nạ dùng được cả khi mắt tắt (như After Effects). Mặt nạ trống (lớp mặt nạ ngoài khoảng hiện): kiểu thường ẩn lớp, kiểu đảo vẽ lớp không mặt nạ. LUMA đọc điểm ảnh của canvas phụ (`getImageData`), tốn hơn ALPHA; đích không đọc được thì dùng như ALPHA.

Kiểu "track matte" của After Effects, đơn giản nhất mà vẫn đủ: `WidgetSpec.matte?: { layer: string; mode: 'ALPHA' | 'ALPHA_INV' | 'LUMA' | 'LUMA_INV' }`. Lớp được chọn làm mặt nạ tự ẩn khỏi khung (vẫn animate được). Dùng: chữ chỉ hiện trong hình tròn, phổ tần chỉ hiện trong hình vẽ tay, ảnh lộ dần theo một hình có cắt nét.

- Render Core: `layoutFrame` gom chuỗi hình của lớp và mặt nạ thành một nhóm; bước vẽ dùng canvas phụ và `globalCompositeOperation = 'destination-in'` (ALPHA) hoặc chuyển độ sáng thành alpha (LUMA). Export Worker dùng `OffscreenCanvas` như hiện có.
- **Mềm viền (0.16.0, T-162):** `matte.feather` (pt, 0–200, animate được): canvas mặt nạ được vẽ qua `ctx.filter = blur()` lúc áp `destination-in/out`; Preview và Export Worker (OffscreenCanvas) cùng đường vẽ; trình duyệt không có `ctx.filter` (Safari) thì viền cứng, ô Mềm viền báo.
- Giới hạn: tối đa 8 lớp có mặt nạ mỗi khung; mặt nạ không lồng mặt nạ; mặt nạ phải ở cùng cấp precomp. Vượt giới hạn: cảnh báo `WARN_MATTE_*`, vẽ như không có mặt nạ.
- Chọn mặt nạ ở cột phải (mục Biến đổi: ô **Mặt nạ** chọn lớp + kiểu) và kéo-thả "dây" từ lớp này sang lớp kia trên Timeline (bản sau).
