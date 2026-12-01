---
doc: UI-DIRECTION.md
doc_title: "Định hướng hình ảnh: khung preview và giao diện web"
section: "8.3 Các bước (T-160)"
path: "8. Thiết kế lại cho 1.1 (D-82) > 8.3 Các bước (T-160)"
chunk: 8-3-cac-buoc-t-160.md
source_lines: 466-475
source_sha1: 71d5debd55
ids: [D-59, D-82]
---
### 8.3 Các bước (T-160)
1. **Chọn hướng:** chụp giao diện hiện tại (sáng/tối, Cơ bản/Nâng cao) làm bằng chứng; chạy vòng chọn hướng của impeccable với các ứng viên 8.2; comp cho hai bề mặt: Preview có dự án đã nạp và Thư viện. Chủ dự án chốt; ghi hướng, ảnh comp và bảng token vào đây và vào D-82.
2. **Token và phông:** bộ token mới theo cơ chế mục 5.2 (kiểm AA tự động như T-48), ánh xạ bảng màu cũ, phông OFL tự host.
3. **Khung:** thanh trên, thẻ, sân khấu và cách đóng khung bản in thử, thanh phát.
4. **Từng panel:** inspector Preview, Editor (Lớp, Timeline, Đồ thị, Thiết lập), Settings, các hộp thoại (Xuất, Chữ, PSD, chia sẻ preset…).
5. **Thư viện** (T-25) trong thế giới mới; dữ liệu từ `index.json` (T-16).
6. **Hoàn thiện:** viết lại `apps/web/DESIGN.md` (và `.impeccable/design.json`), sửa hướng dẫn vi + en (D-59), `npm run a11y` 0 vi phạm, test thành phần xanh.

Mỗi bước một hoặc vài PR nhỏ vào `main`, không xếp chồng.
