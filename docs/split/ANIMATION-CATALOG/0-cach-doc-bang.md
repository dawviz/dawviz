---
doc: ANIMATION-CATALOG.md
doc_title: "Danh mục hiệu ứng chuyển động và đường cong nội suy"
section: "0. Cách đọc bảng"
path: "0. Cách đọc bảng"
chunk: 0-cach-doc-bang.md
source_lines: 7-20
source_sha1: 05c12730fb
ids: [AD-07, D-81]
---
## 0. Cách đọc bảng

**Ưu tiên** (đã chốt, là phạm vi chính thức): `v1.0` = bản phát hành 1.0, `v1.1` = bản 1.1, `sau` = bản 1.2 trở đi.

**Điều chỉnh phạm vi 1.0 (D-81, 2026-12-01):** các mục cần mô hình đường dẫn/mặt nạ hình học hoặc chạy cả cảnh nhiều lần mỗi khung (Mask animate, Trim path, Dash offset, Round corners, Repeater, Grid/Radial clone, Echo/Ghost trail, Instancing có stagger) chuyển từ `v1.0` sang `v1.1`. Phần còn lại của T-34 làm theo bốn gói nhỏ: T-34a hoà trộn và màu (hiệu ứng lớp: bộ lọc, Flash, Vignette), T-34b chuyển động thủ tục và vật lý (Wiggle, Oscillate, Shake, Squash, Bounce, Spring, Overshoot, Anticipation, Stagger), T-34c camera 2D, T-34d lộ (wipe tuyến tính/xuyên tâm, Iris). Chế độ hoà trộn (§20) đã có từ T-134.

**Kỹ thuật:**

* `C2D`: làm được bằng Canvas 2D hiện có.
* `GL`: cần shader WebGL2 (biến dạng điểm ảnh, xử lý toàn khung); chờ Spike T-27.
* `$`: tốn tài nguyên, cần giới hạn hoặc chất lượng giảm khi xem trước.

Mọi hiệu ứng phải giữ **tất định** (AD-07): là hàm của `t`; ngẫu nhiên dùng PRNG có seed; hiệu ứng "nhớ quá khứ" (vệt, tiếng vọng) được tính bằng cách lấy mẫu lại các thời điểm trước `t`, không giữ trạng thái giữa các khung.
