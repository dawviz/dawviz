# Hướng dẫn sử dụng DAW Visualizer

DAW Visualizer biến tệp dự án nhạc của bạn thành video: nốt nhạc chạy trên piano roll, kèm tên bài, hợp âm, bộ đếm nốt và đồng hồ. Mọi thứ chạy trong trình duyệt, tệp của bạn không gửi đi đâu cả.

Hướng dẫn này viết dần theo ứng dụng. Phần nào chưa có trong ứng dụng thì chưa có ở đây.

[English version](en/README.md)

## Mục lục

1. [Mở dự án](01-mo-du-an.md): tệp nào mở được, khi thiếu tệp `.mid`, đọc cảnh báo.
2. [Dựng: xem, phong cách và bài](02-xem-truoc.md): phát bài, chọn phong cách video, nạp âm thanh, ẩn hoặc solo track.
3. [Dựng: lớp, timeline và keyframe](03-chinh-sua.md): sắp xếp các khối trên khung video, đổi hình thức nốt. Cả hai trang nói về cùng một thẻ **Dựng**: Cơ bản mở với Timeline đóng, Ctrl+J mở Timeline.
4. [Thẻ Cài đặt](04-cai-dat.md): giao diện sáng/tối, màu nhấn, mở và lưu preset.
5. [Phím tắt](05-phim-tat.md).
6. [Xuất video](06-xuat-video.md): chọn kích thước và định dạng, theo dõi tiến độ, hủy.
7. [Thử nghiệm xuất video](07-thu-nghiem.md): giúp thử xuất video trên máy của bạn và gửi kết quả.
8. [Chèn số liệu vào chữ](08-cho-giu.md): ô chữ, `{bpm}`, `{title}`, `{notes}` và cách chọn kiểu hiện số.
9. [Bản nhạc](09-ban-nhac.md): viết nốt thành bản nhạc, nốt đang phát sáng và phóng to, nét viết tay.
10. [Widget phân tích](10-phan-tich.md): tempo, ô nhịp, giọng, velocity, mật độ, vòng cao độ, tên đoạn, lời, automation, cách ghi tên nốt.
11. [Dùng với AI agent](11-ai-agent.md): nhờ AI viết preset hoặc điều khiển ứng dụng, ba cách dùng, `?agent=1`.
12. [Thư viện](12-thu-vien.md): tìm, xem trước trên bài của bạn và cài preset cộng đồng.

## Vài điều nên biết trước

- **Cơ bản và Nâng cao.** Lần đầu mở ứng dụng, một hộp thoại hỏi bạn muốn bắt đầu thế nào: **Tôi mới dùng** (vào Cơ bản) hoặc **Tôi biết phần mềm dựng video** (vào Nâng cao); bấm Esc là Cơ bản. Ứng dụng nhớ lựa chọn và không hỏi lại. Sau đó dùng nút chuyển **Cơ bản · Nâng cao** ở góc trên bên phải. Cơ bản chỉ hiện những thứ hay dùng. Nâng cao hiện đủ mọi tuỳ chọn. Đổi qua lại lúc nào cũng được, thiết lập của bạn không mất.
- **Tìm thiết lập.** Ô **Tìm thiết lập…** ở đầu bảng bên phải (bảng Thuộc tính của thẻ Dựng). Gõ một phần tên thiết lập, có dấu hay không dấu đều được (`mau vach` tìm ra **Màu vạch**): chỉ còn các mục và ô khớp. Ở Cơ bản, ô chỉ có ở Nâng cao vẫn hiện ra nếu khớp, không cần bấm **Thêm tuỳ chọn**. Gõ đúng tên mục (ví dụ `Thiết lập`) thì cả mục hiện ra. Bấm Esc hoặc xoá chữ để về như cũ.
- **Hoàn tác.** Hầu hết mọi thay đổi đều hoàn tác được bằng Ctrl+Z (⌘Z trên Mac). Nút đồng hồ cạnh Hoàn tác/Làm lại (hai mũi tên cong ở thanh trên; màn hình hẹp chỉ hiện biểu tượng, rê chuột để xem tên) mở danh sách các bước đã làm; bấm vào một bước để quay về đúng lúc đó.
- **Nút ↺.** Bên trái ô của mỗi thiết lập có nút ↺: mờ khi thiết lập đang là giá trị gốc, sáng lên khi bạn đã đổi nó, ở mọi mục (Vị trí, Thiết lập, Chữ, hình thức nốt…). Bấm để đưa thiết lập đó về giá trị gốc của phong cách video hoặc preset vừa áp; widget mới thêm thì về giá trị mặc định của loại đó. Cách nhanh hơn: giữ Alt (Option trên Mac) rồi bấm vào **chữ nhãn** của thiết lập (không bấm vào ô nhập). Mỗi lần khôi phục là một bước hoàn tác riêng.
- **Rê chuột lên nút** để xem tên và phím tắt của nút.

## Ô nhập số

Các ô số trong ứng dụng dùng chung một cách nhập:

- Bấm vào ô rồi gõ số, bấm Enter.
- Gõ phép tính cũng được: `120+40`, `1920/2`.
- Ô thời gian (`1:30`, `90.5`) cũng nhận phép tính (`1:30+15`, `(2:00-0:10)/2`) và `+=10`, `-=0:05`, `*=2`, `/=2` như ô số.
- Gõ `+=10` để cộng thêm 10 vào giá trị đang có, `-=10` để bớt đi, `*=2` để nhân đôi, `/=2` để chia đôi.
- Giữ chuột trên ô rồi kéo lên hoặc xuống để đổi giá trị. Giữ Shift khi kéo để đổi nhanh gấp 10, giữ Alt để đổi chậm lại 10 lần.
- Gõ sai thì ô giữ nguyên giá trị cũ và báo lý do ngay bên dưới.

## Giới hạn đã biết (bản demo)

- **Xuất video** thử nhiều nhất trên Chrome. Firefox xuất chậm hơn (khoảng gấp đôi) và chỉ hỏi nơi lưu sau khi xuất xong.
- **Âm thanh AAC** chưa kiểm trên Windows và macOS. Trên Linux, Chrome và Firefox không mã hoá được AAC nên ứng dụng tự dùng codec khác (xem [Xuất video](06-xuat-video.md)).
- **Chưa lưu phiên làm việc:** đóng hoặc tải lại trang thì mất các chỉnh sửa. Hãy xuất video trước khi đóng.
- **Không hỗ trợ điện thoại và máy tính bảng**; hãy dùng máy tính. Mở trên thiết bị cầm tay sẽ hiện thẻ vàng báo điều này ở đầu màn hình; bấm × để đóng (không hiện lại trong phiên đó).
- **Thanh công cụ thu gọn.** Ở thẻ Dựng, khi khung hẹp, các nút công cụ và tỉ lệ khung chỉ hiện mục đang chọn; rê chuột, bấm hoặc Tab vào để bung ra chọn mục khác.
- Chỉ một tab xuất video tại một thời điểm.

## Ghi công

Tác giả, nguồn của phong cách Bản in và phông chữ: [CREDITS.vi.md](../../CREDITS.vi.md).
