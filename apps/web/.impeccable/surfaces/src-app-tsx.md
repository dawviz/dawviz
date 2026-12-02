---
version: 1
slug: "src-app-tsx"
primary_target: "src/App.tsx"
related_targets: ["src/components/Editor.tsx","src/components/SessionSettings.tsx"]
---

# Bề mặt: toàn bộ ứng dụng web DawViz 1.1 (Xem trước, Chỉnh sửa, Thư viện, Cài đặt)

## Phạm vi và chế độ
- Thiết kế lại toàn bộ `apps/web` và thêm thẻ **Thư viện** (T-25) trong thế giới mới, theo D-82 / T-160. Chế độ: **Operate**. Cách dựng: code-led (không có comp ảnh; phác thảo HTML là bố cục phải khớp).
- Người dùng: beatmaker làm nhạc tại nhà (thắng khi mâu thuẫn), giảng viên piano, VJ/power user. Việc chính: mở dự án → chọn phong cách → chỉnh → xuất video; ở Thư viện: duyệt, xem trước trên dự án đang mở, cài preset đã kiểm băm.
- Chủ dự án đã chốt (2026-12-01): được đổi tổ chức vùng làm việc; phản mục tiêu là **lấn át khung video** và **giống đồ hoá trang**; có cả nền tối và nền trắng; giữ giao diện 1.0 ở địa chỉ riêng `/app/1.0/` (D-83), không có công tắc giao diện cũ trong ứng dụng.

## Direction contract
THESIS: Nốt nhạc của chính dự án là trang trí duy nhất của giao diện: hoạt động nốt được vẽ thành mã vạch mảnh (dưới mỗi track, trong làn Nhạc của timeline, trên thanh tua). Từ chối mặc định của thể loại: bàn dựng xám đậm với các panel đóng hộp và một màu nhấn neon/cam.
OWN-WORLD: Datamatics. Tối: nền #121212, mực #E0E0E0, phụ #9A9A9A. Sáng: nền #F2F2F0, mực #141414, phụ #5E5E5E, khay sân khấu #E4E4E1 và khung video viền mực 1 px. Một đỏ duy nhất (#FF3B30 tối / #CE261C sáng, đã chỉnh từ #D92B21 để đạt AA, UI-DIRECTION 8.7) chỉ cho thẻ đang mở, vạch chọn 4 px, keyframe đang chọn, vạch phát và phần đã phát của mã vạch. Một phông mono (JetBrains Mono, OFL, tự host), 12 px, tiêu đề mục in hoa đậm giãn 0.08em, số căn phải. Vùng tách bằng kẻ 1 px mờ 25–30 %, không hộp, bo 0–2 px, không bóng, không gradient. Chọn bằng đảo nền. Đường gióng giữ màu xanh mòng két #008C9E.
STORY: Người dùng thấy bài của mình như dữ liệu ngay khi mở: mã vạch cả bài trên thanh tua, mã vạch từng track; hiểu track nào chơi ở đâu mà không cần nghe; đổi phong cách, chỉnh, xuất. Ở Thư viện, mỗi preset có mã, dấu vân tay mã vạch và băm đã kiểm, nên tin được trước khi cài.
FIRST VIEWPORT: Thẻ Xem trước 1440×900: thanh trên 48 px (DAW Visualizer | tên tệp; thẻ Xem trước, Chỉnh sửa, Thư viện, Cài đặt; Cơ bản|Nâng cao, Mở tệp, Xuất video nền đặc, theme, ngôn ngữ). Trái 240 px: Phong cách video có ảnh nhỏ, mục chọn đảo nền + vạch đỏ, lối "Xem thêm trong Thư viện →". Giữa: khung video trắng 16:9 khoảng 720×405, sáng nhất màn hình. Dưới khung: nút phát, vị trí nhạc 036.2.1 cỡ lớn, thời gian, thanh tua mã vạch cao khoảng 56 px có đường sin, phần đã phát đỏ, nhãn đoạn bài theo tỉ lệ. Phải 320 px: 01 Bài, 02 Hình thức, 03 Track (mỗi track có mã vạch). Tín hiệu tương tác: chọn một track hay một làn thì mã vạch và số của nó nổi lên, phần còn lại lùi thành vạch mờ. Chuyển động: đổi trạng thái tức thì hoặc 2 khung ≤ 90 ms, không easing mềm; vạch phát và phần đã phát cập nhật theo khung; giảm chuyển động thì giữ ảnh tĩnh.
FORM: thế giới catalog ikeda-datamatics (thắng ở vòng chung kết sau một lần quay lại; không thuộc danh sách gốc của tôi), seed:ee1cf3d9033787e2.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Tham chiếu
- Phác thảo HTML (cục bộ, không commit): `.impeccable/mocks/decision/final-ikeda.html` (Xem trước tối, bố cục phải khớp) và `.impeccable/mocks/datamatics/{preview,editor,library,settings}-{dark,light}.html`.
- Ảnh chụp đã commit: `docs/design/images/datamatics/*.webp`. Là ảnh phác thảo, không phải giao diện dựng xong; thanh phát của bản nền trắng chưa hoàn thiện.
- Thước đo chất lượng của thế giới: thẻ catalog ikeda-datamatics (bản cục bộ ở `.impeccable/reference/`, không commit vì giấy phép ảnh).

## Quyết định đã đo và chốt (2026-12-01, D-84, UI-DIRECTION §8.7)
- Phông: JetBrains Mono (OFL, tự host); nhãn và nút 11 px giãn −0,02 em, giá trị và tiêu đề mục 12 px; cột nhãn inspector ≥ 144 px. Còn phải kiểm lại bề rộng bằng ảnh chụp giao diện đã dựng.
- Mã vạch: canvas 2D, gom nốt theo cột điểm ảnh một lần cho mỗi (dự án, bề rộng), phần đã phát là lớp phủ cắt; aria-hidden.
- Màu nhấn: Đỏ tín hiệu sáng #CE261C; ba bảng còn lại giữ giá trị ở §8.7; AA kiểm tự động trên token thật.
- Thanh phát: năm nút 32 px, Phát là nút duy nhất tô đặc, Lặp bật = đảo nền + chấm nhấn.

## Còn mở
- Đo bề rộng chuỗi tiếng Việt trên giao diện đã dựng (ô số có đơn vị, hàng track).
- Đo mã vạch trên máy yếu (T-27).
