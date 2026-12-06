---
doc: ANIMATION-CATALOG.md
doc_title: "Danh mục hiệu ứng chuyển động và đường cong nội suy"
section: "3. Đồ thị (Graph Editor)"
path: "3. Đồ thị (Graph Editor)"
chunk: 3-do-thi-graph-editor.md
source_lines: 59-80
source_sha1: 06214ecf0e
ids: []
---
## 3. Đồ thị (Graph Editor)

| Tính năng | Mô tả | Ưu tiên |
|---|---|---|
| **Value graph** | Trục dọc là giá trị thuộc tính theo thời gian | v1.0 |
| **Speed graph** | Trục dọc là **tốc độ** (độ lớn đạo hàm); kéo đỉnh để dồn chuyển động; dễ chỉnh cảm giác nhanh/chậm | v1.0 |
| Velocity + influence bằng số | Nhập tốc độ vào/ra (đơn vị/giây) và influence (%) cho từng keyframe | v1.0 |
| Hiển thị gia tốc | Đường đạo hàm bậc hai (tham khảo, chỉ xem) | sau (**đã làm** 1.1) |
| Nhiều đường cong chồng nhau | Xem `x`, `y`, độ mờ, tỉ lệ cùng lúc; phân biệt bằng kiểu nét + nhãn (không tô màu, DESIGN.md) | v1.1 ✅ |
| Chuẩn hoá khung nhìn | Co mọi đường cong về 0–1 để so sánh | v1.1 ✅ |
| Bắt dính | Vào keyframe, nhịp nhạc, khung hình, giá trị tròn | v1.0 |
| Thao tác tay cầm | Flatten (làm phẳng), Align, Break (tách rời), đổi kiểu hàng loạt | v1.1 ✅ |
| Co giãn thời gian vùng chọn | Kéo dãn/thu một nhóm keyframe theo tỉ lệ | v1.1 ✅ |
| Sao chép/dán easing | Dán đường cong từ keyframe này sang keyframe khác | v1.0 |
| Thư viện easing | Lưu đường cong thành preset, kéo thả áp dụng | v1.0 |
| Đường cong "ma" | Hiện đường cong trước khi sửa để so sánh | v1.1 ✅ |
| Bake | Chuyển biểu thức, binding hoặc template thành keyframe thật để chỉnh tay | v1.1 ✅ (biểu thức, binding) |

**Đã làm (T-33, 2026-11-22):** mọi mục `v1.0` của bảng này: chế độ **Đồ thị** của panel Timeline (đồ thị giá trị và tốc độ, vận tốc/ảnh hưởng bằng số, bắt dính, sao chép/dán easing, thư viện easing). Dòng Vị trí đã hiện hai đường x/y, nhưng chồng nhiều thuộc tính tuỳ chọn vẫn là `v1.1`.

**Đã làm (T-33 bản 1.1, 2026-12-06):** mọi mục `v1.1` và đồ thị gia tốc (`GraphEditor.tsx`, logic `apps/web/src/lib/graphOps.ts`; không đổi lược đồ scene). Quy ước đã chọn: (1) **không có cờ "tách tay cầm" lưu trên keyframe**: tay cầm của keyframe *thẳng hàng* (vận tốc vào ≈ ra, sai số 2%) kéo theo tay kia; nút **Tách tay cầm** (trạng thái giao diện trong phiên) hoặc giữ Ctrl/⌘ khi kéo thì không (Alt vẫn là tắt bắt dính, Shift là khoá trục); Flatten/Align tách tay cầm đang dính keyframe ra ảnh hưởng 1/3. (2) Đổi kiểu hàng loạt = ô **Giữa các keyframe** (đều/giữ/cong mượt) cho mọi keyframe đang chọn; easing hàng loạt dùng Thư viện easing/Dán easing (đã áp cho nhiều keyframe). (3) Co giãn vùng chọn quanh mép đối diện, Ctrl/⌘ quanh vạch phát; keyframe mốc phách/tick/ô nhịp giữ loại mốc. (4) Bake: lấy mẫu `animationSampler` mỗi 1/30 s trên khoảng hiển thị của lớp (không có thì cả bài), rút gọn bằng `bakeKeys` của T-29 (Douglas–Peucker, ngưỡng 0,5% biên độ, quá 256 keyframe thì nới ngưỡng và báo). Chuyển động cấp widget (`motion`) không nằm trong `animate` nên không Bake ở đây. "Template" chưa có khái niệm tương ứng.
