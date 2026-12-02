---
doc: UI-DIRECTION.md
doc_title: "Định hướng hình ảnh: khung preview và giao diện web"
section: "8.5 Hướng đã chọn: Datamatics (chốt 2026-12-01)"
path: "8. Thiết kế lại cho 1.1 (D-82) > 8.5 Hướng đã chọn: Datamatics (chốt 2026-12-01)"
chunk: 8-5-huong-da-chon-datamatics-chot-2026-12-01.md
source_lines: 479-512
source_sha1: 681fa2fe43
ids: [D-51, D-52]
---
### 8.5 Hướng đã chọn: Datamatics (chốt 2026-12-01)
Nguồn: thế giới `ikeda-datamatics` của thư viện impeccable (nghệ thuật dữ liệu đen trắng), chuyển thành một bàn dựng làm việc được. Thế giới chỉ góp bốn thứ: chữ, màu, mật độ và **một nét riêng**; bố cục, điều hướng và điều khiển vẫn là điều khiển web quen thuộc (chế độ Operate). Hợp đồng hướng đi đầy đủ (THESIS, OWN-WORLD, STORY, FIRST VIEWPORT, FORM, FINISH) nằm ở `apps/web/.impeccable/surfaces/src-app-tsx.md`.

**Nét riêng: mã vạch nốt.** Hoạt động nốt của dự án vẽ thành vạch dọc 1 px với mật độ theo nốt: dưới mỗi dòng track, trong làn Nhạc của timeline, trên thanh tua (kèm đường sin mảnh) và làm "dấu vân tay" của preset trong Thư viện. Phần đã phát (bên trái vạch phát) dùng màu nhấn. Chọn một track hay một làn thì mã vạch và số của nó nổi lên, phần còn lại lùi thành vạch mờ.

**Token** (bảng dưới là bản nháp khi chọn hướng; giá trị đã dựng ở T-160 (b), 2026-12-02, nằm ở `apps/web/src/index.css` và `apps/web/DESIGN.md` mục Colors, kiểm AA tự động bằng `lib/theme.test.ts`. Thêm token `tray` cho khay sân khấu; kẻ phân vùng và viền điều khiển là mực trộn sẵn với nền (`line` `#505050` / `#BBBBB9`, `line-control` `#8E8E8E` / `#6D6D6C`); `surface-raised` `#1C1C1C` / `#FAFAF9` cho ô nhập, menu và hover; "Bản in đỏ" đã lưu ở 1.0 đổi thành Đỏ tín hiệu):

| Vai trò | Tối | Sáng |
| :--- | :--- | :--- |
| Nền ứng dụng (một lớp, không panel riêng) | `#121212` | `#F2F2F0` |
| Mực (chữ chính, kẻ, mã vạch) | `#E0E0E0` | `#141414` |
| Chữ phụ | `#9A9A9A` | `#5E5E5E` |
| Kẻ phân vùng | mực, độ đục 30 % | mực, độ đục 25 % |
| Khay sân khấu | nền | `#E4E4E1`, khung video viền mực 1 px |
| Màu nhấn (một duy nhất, Đỏ tín hiệu) | `#FF3B30` | `#CE261C` (đã chỉnh từ `#D92B21` để đạt AA, mục 8.7) |
| Nguy hiểm (kèm biểu tượng) | `#FF8A80` | `#951A12` |
| Đường gióng trên khung video | `#008C9E` (giữ nguyên) | `#008C9E` |

Quy tắc: một phông mono tự host (JetBrains Mono, OFL; phông khác phải đo được với chuỗi tiếng Việt dài), 12 px, tiêu đề mục in hoa đậm giãn 0.08em, số đều căn phải; không hộp, không bóng, không gradient, bo 0–2 px; chọn bằng đảo nền (nền mực, chữ màu nền); nút "Xuất video" nền mực đặc; màu nhấn chỉ cho thẻ đang mở, vạch chọn 4 px, keyframe đang chọn, vạch phát và phần đã phát; đổi trạng thái tức thì hoặc 2 khung ≤ 90 ms. Khung video vẫn theo preset (D-51), là vùng sáng nhất màn hình. Bộ màu nhấn D-52 giữ cơ chế: Đỏ tín hiệu (mặc định), Cam studio, Đồng, Hồng riso.

**Ảnh phác thảo** (ảnh HTML dựng nhanh để chọn hướng, không phải giao diện đã dựng; thanh phát đã hoàn thiện cho cả hai nền, mục 8.7; ảnh nền trắng còn dùng đỏ cũ `#D92B21`):

| Màn | Tối | Sáng |
| :--- | :--- | :--- |
| Xem trước | `docs/design/images/datamatics/preview-dark.webp` | `docs/design/images/datamatics/preview-light.webp` |
| Chỉnh sửa, Timeline và keyframe | `docs/design/images/datamatics/editor-dark.webp` | `docs/design/images/datamatics/editor-light.webp` |
| Thư viện | `docs/design/images/datamatics/library-dark.webp` | `docs/design/images/datamatics/library-light.webp` |
| Cài đặt | `docs/design/images/datamatics/settings-dark.webp` | `docs/design/images/datamatics/settings-light.webp` |
| Khởi đầu (chưa có dự án + hộp "Bạn muốn bắt đầu thế nào?") | `docs/design/images/datamatics/start-dark.webp` | `docs/design/images/datamatics/start-light.webp` |

**Chỗ đặt Thư viện:** thẻ thứ tư "Thư viện" cạnh Xem trước, Chỉnh sửa, Cài đặt; xem trước chạy trên dự án đang mở; cột Phong cách video ở Xem trước có lối "Xem thêm trong Thư viện →".

**Bốn việc còn mở khi chốt hướng** đã được đo và quyết định ở mục 8.7.
