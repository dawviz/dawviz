---
doc: UI-DIRECTION.md
doc_title: "Định hướng hình ảnh: khung preview và giao diện web"
section: "8.9 Không gian Dựng và timeline lồng cấp (D-86, 2026-12-08)"
path: "8. Thiết kế lại cho 1.1 (D-82) > 8.9 Không gian Dựng và timeline lồng cấp (D-86, 2026-12-08)"
chunk: 8-9-khong-gian-dung-va-timeline-long-cap-d-86-20.md
source_lines: 557-568
source_sha1: 24224c9020
ids: [D-86, D-87]
---
### 8.9 Không gian Dựng và timeline lồng cấp (D-86, 2026-12-08)

Đã duyệt bằng demo tương tác (cùng thế giới Datamatics: góc vuông, một màu nhấn, chọn bằng đảo nền hoặc vạch 4 px).

- **Đầu timeline, ở mọi cấp:** thước hai dòng (ô.phách đậm ở trên, thời gian mờ ở dưới) → Phase → Nhạc. Ba hàng dính, không cuộn theo danh sách lớp.
- **Hàng Cảnh:** các lớp precomp nối tiếp không chồng nhau ở cấp đang xem vẽ chung một hàng; mỗi thanh mang tên cảnh, tên preset và nút › ở mép phải; cảnh đang chọn có vạch nhấn 4 px ở đáy, không đóng khung. Nút **Tách hàng/Gộp hàng** ở cột tên; bấm chữ **Cảnh** chọn mọi cảnh. Cảnh chồng ngắn ở chỗ chuyển cảnh (dưới nửa thanh ngắn hơn) vẫn vào hàng: hai cảnh chồng nhau xen kẽ nửa trên / nửa dưới, hàng cao 40 px. Precomp chồng dài hơn hoặc nằm trong cảnh khác giữ hàng riêng. Thả ô phong cách vào chỗ trống của Timeline, dải Cảnh hoặc thanh tua mở hộp thoại **Đặt vào đoạn bài** (D-87): chọn phase có sẵn hoặc Phase mới (tên, Từ/Đến theo ô nhịp hoặc thời gian), xác nhận thêm phase + cảnh mang phong cách đó trong một bước hoàn tác. Gộp hàng = xem theo thời gian; Tách hàng = xem thứ tự chồng thật: hàng cảnh ở đúng chỗ giữa các lớp (không gom lên trên), có số thứ tự theo thời gian (11 px `text-faint`) trước tên và vạch `line-strong` 1 px ở mép trái.
- **Vào precomp:** nhấp đúp hoặc ›; thanh đường dẫn; timeline phóng theo khoảng của precomp, chừa ~20 % mỗi bên, phần ngoài phủ mờ. Vẫn thấy hàng Cảnh với cảnh trước và sau (mờ).
- **Đích áp preset:** khối "Áp cho" ở đầu cột Phong cách ghi tên cảnh đang chọn kèm khoảng thời gian, hoặc "Cả bài (n cảnh)"; nút "Áp cho cả bài" để bỏ chọn. Rê/tiêu điểm lên ô = sân khấu vẽ thử, có nhãn "Xem thử · chưa áp" và khung nét đứt 1 px. Ô preset đang dùng cho cảnh chọn: đảo nền dòng tên.
- **Kéo thả:** đang kéo ô preset thì thanh cảnh dưới con trỏ có viền nét đứt 2 px; dòng gợi ý trên thanh công cụ timeline nói chỗ thả.
- **Thanh tua:** đường sin chỉ có khi đã nạp âm thanh (8.7 mục 4, D-86 mục 1), ở cả thanh lớn và thanh gọn; thanh gọn để vị trí nhạc 16 px, lớn hơn thời gian.

**Gộp thẻ (T-169, 2026-12-08).** Hai thẻ Xem trước và Chỉnh sửa thành một thẻ **Dựng** (en Studio, `#tab-build`); thanh trên còn ba thẻ: Dựng, Thư viện, Cài đặt. Một sân khấu duy nhất là sân khấu của Editor (chọn, kéo, công cụ vẽ, lớp phủ), nên thao tác trên sân khấu dùng được ở cả Cơ bản lẫn Nâng cao (Ctrl+Z hoàn tác). Cột trái là Phong cách video (khối Áp cho, ô, preset; Ctrl+B, thu gọn còn dải mỏng), cột phải là Thuộc tính (Ctrl+Alt+B). Chưa chọn widget thì Thuộc tính mở đầu bằng mục Bài và Track (phần inspector cũ của Xem trước), rồi tới các mục của khung. **Cơ bản** mở với Timeline đóng: dưới khung là thanh phát lớn (có sóng âm), dải Cảnh và lưới track; Ctrl+J mở Timeline. **Nâng cao** mở sẵn Timeline (hàng Cảnh và làn Nhạc đã nằm trong đó nên không còn dải Cảnh; thanh phát gọn một hàng). Mỗi chế độ nhớ bố cục panel riêng. Rê ô phong cách vẽ thử ngay trên sân khấu chung. Chưa mở dự án: vùng thả tệp lớn, bảng MIDI/schema và thông báo nằm thế chỗ khung.
