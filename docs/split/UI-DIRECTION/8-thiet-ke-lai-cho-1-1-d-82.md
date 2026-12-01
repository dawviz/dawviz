---
doc: UI-DIRECTION.md
doc_title: "Định hướng hình ảnh: khung preview và giao diện web"
section: "8. Thiết kế lại cho 1.1 (D-82)"
path: "8. Thiết kế lại cho 1.1 (D-82)"
chunk: 8-thiet-ke-lai-cho-1-1-d-82.md
source_lines: 436-473
source_sha1: c0a06c5317
ids: [D-48, D-49, D-51, D-52, D-53, D-54, D-57, D-59, D-82]
---
## 8. Thiết kế lại cho 1.1 (D-82)

### 8.1 Quyết định và phạm vi
Ở bản 1.1, toàn bộ giao diện web (Preview, Editor, Settings, các hộp thoại) và màn hình **Thư viện** (T-25) được thiết kế lại trong **một** thế giới thị giác mới (D-82, task T-160). Cấu trúc D + A + E (mục 5.3, D-53) và bảng màu dựng sẵn (mục 5.4) chỉ còn áp dụng cho 1.0. **Đến khi hướng mới được chốt và `apps/web/DESIGN.md` được viết lại, hệ hiện hành vẫn là chuẩn** cho mọi sửa đổi giao diện.

Giữ nguyên (không thuộc phần thiết kế lại):
- Khung video "Bản in" và quy tắc hai thế giới (mục 1, D-51): token app không bao giờ vào khung video; ảnh xem trước của preset trong Thư viện cũng là thế giới video.
- Theme chỉ đổi màu qua bộ token cố định (mục 5, D-52). Bộ token được định nghĩa lại **một lần** trong T-160; bảng màu người dùng đã lưu phải được ánh xạ sang bảng mới, không làm hỏng tuỳ chọn cũ. Theme cộng đồng (1.1) chỉ mở sau khi bộ token mới ổn định.
- Nguyên tắc D-54 (mục 7), Cơ bản/Nâng cao (D-48), ô số cho mọi điều khiển kéo (D-49, D-57), hướng dẫn thay chữ trên giao diện (D-59).
- AA cho mọi theme (quy tắc ở mục 5.4), i18n en/vi và chịu chuỗi tiếng Việt dài, phông có giấy phép OFL tự host (CSP `font-src 'self'`), không thêm phụ thuộc vào `packages/*`.
- Mật độ: chịu 15+ track và inspector Nâng cao dài gấp ba (tiêu chí 4 ở mục 3.6).

### 8.2 Ứng viên cho vòng chọn hướng
Lấy từ thư viện thế giới của impeccable (https://impeccable.style/worlds/); mã ở cột đầu là `catalogId` dùng khi chạy vòng chọn hướng. Ảnh chỉ là cảm hứng và tham chiếu comp, không chép chi tiết.

| `catalogId` | Thế giới | Vì sao hợp | Rủi ro |
| :--- | :--- | :--- | :--- |
| `brand-identity-canon-saville-catalog-sleeve` | Danh mục hãng đĩa, nền tối | Mọi phong cách, lớp, track và preset có số danh mục; đồ hoạ tín hiệu là trang trí duy nhất; hợp cả Editor lẫn Thư viện | Chữ in hoa giãn cách khó đọc ở 12 px và với tiếng Việt |
| `design-canon-swiss-grid-poster-wall` | Chương trình nhà hoà nhạc Thuỵ Sĩ, nền sáng | Một màu nhấn, thang chữ mạnh tay, hàng danh sách số căn phải | Gần thế giới cũ (hướng A), ít đổi mới |
| `notation-diagram-systems-labanotation` | Giao diện như một bản tổng phổ, đơn sắc | Panel phát, mục chọn, dàn ý bài kẻ mảnh, gần Timeline + Inspector | Lạnh với beatmaker 20–28 tuổi |
| `vernacular-ephemera-cassette-j-card` | Bìa băng cassette, kẻ dòng, mực một màu | Danh sách track như tracklist; đóng góp cộng đồng như "nộp băng" | Chữ viết tay phải đổi sang grotesk mới chịu được mật độ |

Tham chiếu **bố cục** cho màn hình Thư viện (dùng với bất kỳ hướng nào, chỉ lấy cấu trúc): `operate-a-cutting-bench-select-rail` (dải xem trước, thẻ lọc kèm số đếm), `vernacular-ephemera-socialist-kiosk-print` (hàng lọc theo loại, cấu trúc thẻ), `pop-culture-shelf-doujin-event-catalog` (lưới dày có mã, tìm kiếm, hộp đã cài), `rw-centre-rail-reference-setting` (menu trái đánh số, hộp "đang dùng trong dự án"), `variable-font-specimen` (màn chi tiết thử trước khi cài).

Loại khỏi danh sách: các thế giới mang hình thiết bị âm thanh (đồng hồ VU, bàn phần cứng, drum machine) vì trên màn hình thao tác chúng thành đồ hoá trang của dụng cụ; nhóm poster và pop-culture vì phá mật độ của chế độ Nâng cao.

### 8.3 Các bước (T-160)
1. **Chọn hướng:** chụp giao diện hiện tại (sáng/tối, Cơ bản/Nâng cao) làm bằng chứng; chạy vòng chọn hướng của impeccable với các ứng viên 8.2; comp cho hai bề mặt: Preview có dự án đã nạp và Thư viện. Chủ dự án chốt; ghi hướng, ảnh comp và bảng token vào đây và vào D-82.
2. **Token và phông:** bộ token mới theo cơ chế mục 5.2 (kiểm AA tự động như T-48), ánh xạ bảng màu cũ, phông OFL tự host.
3. **Khung:** thanh trên, thẻ, sân khấu và cách đóng khung bản in thử, thanh phát.
4. **Từng panel:** inspector Preview, Editor (Lớp, Timeline, Đồ thị, Thiết lập), Settings, các hộp thoại (Xuất, Chữ, PSD, chia sẻ preset…).
5. **Thư viện** (T-25) trong thế giới mới; dữ liệu từ `index.json` (T-16).
6. **Hoàn thiện:** viết lại `apps/web/DESIGN.md` (và `.impeccable/design.json`), sửa hướng dẫn vi + en (D-59), `npm run a11y` 0 vi phạm, test thành phần xanh.

Mỗi bước một hoặc vài PR nhỏ vào `main`, không xếp chồng.

### 8.4 Prompt sinh ảnh thử
Dùng cấu trúc mục 3.8: khối nội dung chung (thanh trên, khung "Bản in" 16:9 có dấu cắt, thanh phát, inspector `01 Song` / `02 Look` / `03 Tracks`), một khối **NEW VISUAL WORLD** cho mỗi ứng viên 8.2, và khối tránh (thêm: không đồ hoá trang thiết bị, không chữ mono giãn cách cho nhãn). Màn Thư viện sinh tiếp trong cùng cuộc trò chuyện để giữ hệ: menu trái đánh số có số đếm, lọc "All / Installed / Updates" và theo tỉ lệ khung, lưới thẻ preset (mã danh mục, tên, tác giả, giấy phép, cỡ, nút cài), một thẻ sai băm, panel chi tiết có băm SHA-256 đã kiểm. Ghi kết quả vào mục 4.
