---
doc: SRS.md
doc_title: "ĐẶC TẢ YÊU CẦU PHẦN MỀM (SOFTWARE REQUIREMENTS SPECIFICATION - SRS)"
section: "REQ-STORAGE-06: Preset mới và chia sẻ"
path: "3. YÊU CẦU CHỨC NĂNG CHI TIẾT (FUNCTIONAL REQUIREMENTS) > 3.8. Tùy biến, hiệu ứng và biểu thức (D-38, D-39, D-40) > REQ-STORAGE-06: Preset mới và chia sẻ"
chunk: req-storage-06-preset-moi-va-chia-se.md
source_lines: 961-964
source_sha1: 7226991ac1
ids: [D-14, D-43, REQ-STORAGE-04, REQ-STORAGE-06]
---
#### REQ-STORAGE-06: Preset mới và chia sẻ
* **Hiện trạng (T-24, 2026-11-22):** gói `.dawviz-preset.zip` cho `scene`, `note-style`, `easing`, `particle` (lược đồ `presets/schema/preset-pack.schema.json`), băm SHA-256 từng tài nguyên, giấy phép SPDX bắt buộc trong danh sách cho phép, nhập kèm nhãn "chưa kiểm duyệt". **2026-11-30:** nút "Chia sẻ thành preset…" có thêm ở Hình thức (kiểu nốt), thư viện easing của Graph Editor (đường cong đang chọn) và Thiết lập widget Hạt (`components/SharePreset.tsx`, gói không kèm tài nguyên). Chưa có: `note-transition` (template chưa tự dựng được, T-18), `theme`, `effect` (chưa có nội dung để đóng gói).
* **1.0:** các loại `note-style`, `note-transition`, `easing`, `particle`, `theme`, `effect`, `scene`; JSON Schema, `schemaVersion` và di trú (REQ-STORAGE-04); "Chia sẻ thành preset" xuất `.dawviz-preset.zip` (JSON + tài nguyên + băm + giấy phép SPDX bắt buộc); nhập kèm nhãn "Chưa kiểm duyệt". **1.1:** thư viện cộng đồng trong ứng dụng (D-14), xác minh băm, danh sách thu hồi, kiểm duyệt theo D-43.
