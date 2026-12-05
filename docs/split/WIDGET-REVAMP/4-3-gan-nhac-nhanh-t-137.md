---
doc: WIDGET-REVAMP.md
doc_title: "Tu sửa widget và mở rộng sáng tạo (đợt 2026-11-26)"
section: "4.3 Gắn nhạc nhanh (T-137)"
path: "4. Sáng tạo tự do: Hình, Bút, Gắn nhạc nhanh (D-74) > 4.3 Gắn nhạc nhanh (T-137)"
chunk: 4-3-gan-nhac-nhanh-t-137.md
source_lines: 128-147
source_sha1: 38563596f5
ids: []
---
### 4.3 Gắn nhạc nhanh (T-137)

**Đã làm 2026-11-28** ở Thiết lập (nút ♪ ở Timeline chưa làm). "Theo automation" để chọn ở form Theo nhạc; thêm "Theo âm trầm". Đổi màu dùng `pick()` với bốn màu quanh vòng sắc từ màu hiện tại.

Binding và biểu thức đã làm được mọi thứ nhưng phải biết chọn nguồn, khoảng, easing. **Gắn nhạc nhanh** là menu một cú nhấp trên **mọi** ô số/màu (nút ♪ cạnh nút keyframe ở Thiết lập và ở dòng Timeline), mỗi mục là một công thức điền sẵn binding/biểu thức, sau đó chỉnh như binding thường:

| Công thức | Kết quả (dữ liệu sinh ra) |
|---|---|
| Chạy theo tiến độ bài | `{bind: "progress", from: [0,1], to: [min, max]}` (cắt nét, chiều rộng) |
| Đập theo phách | biểu thức `value * (1 + k * ease(1 - beat.phase, "easeOutCubic"))` |
| Nháy khi có nốt | `{bind: "note.hit"}` từ giá trị hiện tại tới giá trị sáng |
| Theo âm lượng / Theo automation… | `{bind: "audio.level"}` / `track.automation.<id>` |
| Lắc lư theo giây | `oscillate(1 / chu kỳ, biên độ)` |
| Đổi màu theo phách / ô nhịp | biểu thức chọn màu trong bảng màu theo `beat.index`/`bar.index` (cần thêm hàm `pick(i, c0, c1, …)` vào `packages/expr`, tất định) |

Ví dụ của chủ dự án:
- *Thanh chữ nhật kéo theo độ dài bài:* Hình chữ nhật → ♪ ở **Cắt nét · Cuối** → "Chạy theo tiến độ bài".
- *Mắt nhân vật đổi màu theo beat:* vẽ mắt bằng Bút trên một lớp riêng → ♪ ở **Màu tô** → "Đổi màu theo phách".
- *Nhịp thở theo giây:* ♪ ở **Tỉ lệ** → "Lắc lư theo giây".
