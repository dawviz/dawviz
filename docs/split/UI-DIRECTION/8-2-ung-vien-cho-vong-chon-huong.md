---
doc: UI-DIRECTION.md
doc_title: "Định hướng hình ảnh: khung preview và giao diện web"
section: "8.2 Ứng viên cho vòng chọn hướng"
path: "8. Thiết kế lại cho 1.1 (D-82) > 8.2 Ứng viên cho vòng chọn hướng"
chunk: 8-2-ung-vien-cho-vong-chon-huong.md
source_lines: 452-465
source_sha1: b8a1ebdf6e
ids: []
---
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
