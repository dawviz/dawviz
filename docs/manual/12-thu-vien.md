# Thư viện

Thẻ **Thư viện** (cạnh Xem trước, Chỉnh sửa, Cài đặt) là nơi tìm phong cách video, kiểu nốt, đường cong easing, hạt, chuyển động nốt, phông và ảnh nền do cộng đồng đóng góp. Mọi tệp đều được kiểm trước khi dùng, nên bạn không cần lo tệp bị sửa giữa đường.

## Duyệt

- Cột **Danh mục** bên trái lọc theo loại: **Phong cách video**, **Kiểu nốt**, **Đường cong easing**, **Hạt**, **Chuyển động nốt**, **Phông**, **Ảnh nền** (chỉ hiện loại đang có trong danh mục). Số bên phải là số mục.
- Ô **Tìm preset** tìm theo tên, tác giả hoặc mã (ví dụ `VS-003`).
- **Tất cả**, **Đã cài**, **Có bản mới** lọc theo trạng thái.
- Khi danh mục có phong cách video nhiều tỉ lệ khung, hàng nút **Mọi tỉ lệ**, **16:9**, **1:1**, **9:16**… chỉ giữ phong cách có tỉ lệ đó.
- Mỗi thẻ có ảnh xem trước, một dải vạch riêng (dấu vân tay của tệp: cùng tệp thì cùng hình), mã, nhãn mức tin cậy, giấy phép, tên, tác giả và cỡ tệp. Ảnh chỉ được vẽ khi thẻ cuộn tới, nên danh mục dài vẫn mở nhanh. Phong cách có Bản nhạc cần viết bản nhạc trước, nên ảnh của nó hiện chậm hơn một chút.

### Nhãn mức tin cậy

- **Chính thức:** ví dụ do dự án DAW Visualizer làm.
- **Đã duyệt:** người duyệt cộng đồng đã kiểm; tên người duyệt ở cột chi tiết.
- **Cộng đồng:** đã qua kiểm tự động (giấy phép, cỡ, nội dung an toàn) nhưng chưa có người duyệt xem.

Rê chuột lên nhãn để xem giải thích ngắn.

Bấm một thẻ để xem chi tiết ở cột phải: ảnh lớn, mức tin cậy, tác giả, giấy phép, tỉ lệ khung, cỡ và mã SHA-256 (có dấu ✓ **đã kiểm** khi tệp đã tải và khớp).

## Xem trên dự án mẫu hoặc dự án của bạn

Công tắc **Xem trên** ở trên lưới thẻ chọn bài dùng để vẽ ảnh xem trước:

- **Dự án mẫu:** dự án mẫu đi kèm ứng dụng (cùng bài với nút **Thử với dự án mẫu**). Có thể là ảnh do người đóng góp gửi kèm.
- **Dự án của tôi:** vẽ phong cách video trên chính bài bạn đang mở. Chỉ bấm được khi đã mở dự án; khi đã mở dự án, Thư viện chọn sẵn mục này.

## Cài và dùng

- **Phong cách video:** bấm **Cài**. Phong cách xuất hiện ở cột **Phong cách video** của thẻ Xem trước, không cần tải lại trang. Bấm **Áp vào dự án** để dùng ngay; **Gỡ** để bỏ khỏi danh sách. Lỡ xoá phong cách đó ở cột **Phong cách video** thì Thư viện lại hiện nút **Cài** để cài lại.
- **Kiểu nốt:** bấm **Áp vào dự án** để đổi hình nốt của Piano Roll trong dự án đang mở. Hoàn tác được như mọi thay đổi khác.
- **Đường cong easing:** bấm **Cài**. Đường cong vào **Thư viện easing** của Timeline (chế độ Đồ thị), dùng được cho mọi keyframe. **Gỡ** bỏ đúng đường cong đó; nếu bạn đã sửa đường cong cùng tên thì bản của bạn được giữ.
- **Hạt:** bấm **Áp vào dự án** để thêm một lớp Hạt mới vào dự án đang mở.
- **Chuyển động nốt:** bấm **Áp vào dự án** để Piano Roll dùng chuyển động đó (mục Thiết lập › **Hoạt hình của nốt**, chọn **Tuỳ chỉnh (tự dựng)**).
- **Phông:** bấm **Cài** (cần mở dự án). Phông vào tài nguyên của phiên, chọn được trong kiểu chữ, đi cùng phiên và Project Pack. Chỉ nhận phông có giấy phép mở (như OFL).
- **Ảnh nền:** bấm **Cài** để đưa ảnh vào tài nguyên của phiên (dùng được cho lớp Ảnh), hoặc **Đặt làm ảnh nền** ở cột chi tiết để dùng làm ảnh nền của khung.
- Khi tệp trên danh mục có bản mới, nút đổi thành **Cập nhật**.
- Nút **Áp vào dự án** và **Cài** của phông, ảnh nền, hạt, chuyển động nốt bị mờ khi chưa mở dự án (rê chuột sẽ thấy **Mở dự án trước**).

## Khi có trục trặc

- **Chưa cài được** (biểu tượng đỏ): tệp tải về không khớp mã đã kiểm, hoặc không đọc được. Ứng dụng không dùng tệp đó.
- **Đã thu hồi:** người kiểm duyệt đã rút mục này (ví dụ vì giấy phép). Không cài được nữa; nếu đã cài, bạn có thể gỡ.
- **Chưa có ảnh xem trước:** không vẽ được ảnh cho mục này (ví dụ trình duyệt chặn vẽ); vẫn cài và dùng được.
- **Ngoại tuyến:** Thư viện dùng bản danh mục đã lưu lần trước. **Không tải được danh mục:** các phong cách dựng sẵn vẫn dùng bình thường.

Muốn gửi preset của bạn mà không dùng Git: xem [hướng dẫn đóng góp](../COMMUNITY-CONTENT.md) mục 5.
