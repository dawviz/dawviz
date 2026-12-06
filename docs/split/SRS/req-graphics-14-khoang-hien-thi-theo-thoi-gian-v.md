---
doc: SRS.md
doc_title: "ĐẶC TẢ YÊU CẦU PHẦN MỀM (SOFTWARE REQUIREMENTS SPECIFICATION - SRS)"
section: "REQ-GRAPHICS-14: Khoảng hiển thị theo thời gian và theo track"
path: "3. YÊU CẦU CHỨC NĂNG CHI TIẾT (FUNCTIONAL REQUIREMENTS) > 3.8. Tùy biến, hiệu ứng và biểu thức (D-38, D-39, D-40) > REQ-GRAPHICS-14: Khoảng hiển thị theo thời gian và theo track"
chunk: req-graphics-14-khoang-hien-thi-theo-thoi-gian-v.md
source_lines: 941-947
source_sha1: 47a39c12bb
ids: [D-69, P-04, P-09, P-10, REQ-GRAPHICS-09, REQ-GRAPHICS-14, REQ-UI-03, REQ-WIDGET-07]
---
#### REQ-GRAPHICS-14: Khoảng hiển thị theo thời gian và theo track
* **1.0:** mọi widget và phần tử cảnh có danh sách **khoảng hiển thị** (`from`–`to`), nhập bằng giây, `bar.beat` hoặc chọn **marker** của dự án (P-10); có thời gian hiện dần/ẩn dần và easing (REQ-GRAPHICS-09). Mặc định: hiện suốt bài; lớp nằm trong precomp (D-69) mà không có khoảng riêng thì hiện từ giây 0 của precomp tới hết (thời gian cục bộ, như After Effects), nên hiệu ứng vào, lộ dần và text animator chạy lúc precomp bắt đầu chứ không lúc đầu bài. Kéo hai đầu khoảng trực tiếp trên timeline (REQ-UI-03).
* **Gán track:** widget dùng dữ liệu nốt (Piano Roll, Track Info, Live Trigger, Event Counter, bàn phím, P-04…P-09) chọn một, nhiều hoặc tất cả track. Có thể **đổi tập track theo khoảng thời gian** (ví dụ đoạn verse chỉ hiện piano, đoạn điệp khúc hiện thêm dây), khai báo như một khoảng hiển thị kèm danh sách track.
* Spectrum/waveform: khoảng hiển thị như trên; chọn nguồn audio theo REQ-WIDGET-07.
* **Hiện trạng (T-81):** đã có khoảng hiển thị theo giây cho mọi widget (nhập `m:ss` hoặc giây, mốc cuối trống = hết bài, hiện dần/ẩn dần làm mượt), danh sách phase của bài và chỗ giữ `{phase}`, `{next_phase}`, `{phase_elapsed}`, `{phase_remaining}`, `{phase_no}`. Chưa có: nhập theo `bar.beat` hoặc marker (chờ T-42), kéo hai đầu trên timeline, easing chọn được.
* **Hiện trạng (T-52, 2026-11-30): đổi tập track theo đoạn có giao diện.** Mục **Đổi track theo đoạn** ở Thiết lập (Nâng cao) của widget dùng track (trừ Bản nhạc, bỏ qua trường này): mỗi đoạn có **Từ**, **Đến** (trống = hết bài) và các track dùng trong đoạn, Thêm/Xoá đoạn, tối đa 32; ngoài mọi đoạn thì theo mục Track; đoạn chồng nhau thì đoạn bắt đầu trước thắng (có báo). Lệnh `setWidgetTrackRanges` (hoàn tác được), hàm thuần `lib/trackRanges.ts`. **Kéo trên timeline (2026-12-01):** lớp có đoạn track hiện một dải 8 px dưới thanh ở Timeline lớp (chỉ ở khung gốc, không trong precomp); kéo mép đoạn (bắt dính như thanh, Alt tắt; mũi tên nhích 1/30 s, Shift 1 s) đổi `from`/`to`, mốc chung giữa hai đoạn kề dời cùng nhau; một lần kéo là một bước hoàn tác (`dragTrackRangeEdge` ở `lib/trackRanges.ts`). Lớp khoá không kéo được.
