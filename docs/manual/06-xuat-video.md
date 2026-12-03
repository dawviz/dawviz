# Xuất video

[Mục lục](README.md) · [English](en/06-export-video.md)

Bấm **Xuất video** ở góc trên bên phải (cần mở dự án trước). Hộp thoại xuất hiện.

## Chọn cấu hình

- **Kích thước:** 720p, 1080p hoặc 4K, tính theo cạnh ngắn của khung. Khung vuông 1:1 ra 1080×1080, khung ngang 16:9 ra 1920×1080. Cạnh dài tối đa 4096 px; số lẻ được làm tròn thành số chẵn, và hộp thoại báo khi có làm tròn.
- **Tuỳ chỉnh…** (cuối ô Kích thước): gõ **Rộng** và **Cao** tuỳ ý, bằng điểm ảnh. Khi **Giữ tỉ lệ khung video** đang bật, sửa một ô thì ô kia tự tính theo tỉ lệ đang chọn ở ô **Tỉ lệ**: **Như khung video**, một tỉ lệ có sẵn (16:9, 9:16, 1:1, 4:3, 3:4, 4:5, 21:9, 2.39:1) hoặc **Khác (R:C)…** để gõ tỉ lệ riêng như `21:9` hay `2.39`. Tắt nó để nhập cỡ khác hình khung (ví dụ khung 16:9 xuất 1080×1080): khung video được đặt giữa, phần còn lại tô màu nền, và hộp thoại báo điều này. Cạnh ngắn phải từ 128 px, cạnh dài tối đa 4096 px; số lẻ làm tròn xuống số chẵn. Cỡ quá nhỏ thì nút **Bắt đầu xuất** bị khoá và hộp thoại nói lý do.
- **Số khung hình/giây:** 24, 30 hoặc 60.
- **Xuất:** **Cả bài** (mặc định) hoặc **Một đoạn**. Chọn **Một đoạn** rồi gõ **Bắt đầu** và **Kết thúc** theo dạng `1:05.5` (phút:giây) hoặc số giây. Video và âm thanh chỉ lấy đúng đoạn đó. Kết thúc phải sau bắt đầu ít nhất một khung hình, không thì nút **Bắt đầu xuất** bị khoá.
- **Chất lượng:** Thấp, Vừa hoặc Cao. Cao cho tệp lớn hơn.

Dòng tóm tắt bên dưới cho biết kích thước thực, thời lượng, số khung và dung lượng ước tính. Khi xuất cả bài, video dài hơn bài nhạc 2 giây ở cuối; nếu đã nạp âm thanh dài hơn dự án thì video dài theo âm thanh.

Dòng **Tên tệp** cho biết tên sẽ lưu, gồm tên dự án, kích thước và số khung hình/giây, ví dụ `Bai-hat_1920x1080_30fps.mp4`; xuất một đoạn thì thêm đoạn, ví dụ `Bai-hat_1920x1080_30fps_0m45s-1m45s.mp4`. Tên này có sẵn trước khi xuất, nên khi Chrome hoặc Edge hỏi nơi lưu bạn thấy đúng tên.

## Chọn lớp

Mục **Lớp (5/5)** là danh sách các lớp của khung (lớp trên cùng đứng đầu), mỗi lớp một ô đánh dấu, mặc định chọn tất cả. Bỏ đánh dấu một lớp thì lớp đó không có trong lần xuất này; dự án không đổi. Muốn đổi nhiều lớp một lượt: nhấn vào ô của một lớp rồi kéo lên hoặc xuống, mọi lớp kéo qua nhận cùng trạng thái với ô đầu tiên (như kéo qua mắt ở danh sách lớp). Precomp tính là một lớp: chọn nó là chọn cả các lớp bên trong. **Chọn tất cả** đánh dấu lại mọi lớp. Phải chọn ít nhất một lớp.

Mục này có khi khung có từ hai lớp trở lên, lúc xuất **Chuỗi PNG trong suốt** (ở cả hai chế độ) và lúc xuất video ở chế độ Nâng cao. Cách dùng hay gặp: xuất hai lần cùng kích thước, số khung hình/giây và đoạn: lần 1 chỉ lớp nền, lần 2 các lớp còn lại thành chuỗi PNG trong suốt, rồi đặt chồng lên nhau trong phần mềm dựng.

## Định dạng

**Chế độ Cơ bản:** ứng dụng tự chọn định dạng tốt nhất mà trình duyệt của bạn mã hoá được, theo thứ tự ưu tiên giống các phần mềm dựng phổ biến:

1. **MP4 (H.264 + AAC)**, mở được hầu như ở mọi nơi.
2. Máy không mã hoá được AAC thì vẫn là **MP4 H.264** nhưng âm thanh hạ dần sang MP3, rồi Opus, rồi FLAC. Hộp thoại cho biết đang dùng codec nào. Chỉ khi không codec âm thanh nào dùng được thì tệp mới không có tiếng.
3. Trình duyệt không mã hoá được H.264 thì **WebM** (VP9, AV1 hoặc VP8, kèm Opus). Ứng dụng báo rõ.

Nếu không cái nào được, ứng dụng nói rõ và gợi ý thử kích thước nhỏ hơn hoặc dùng Chrome hoặc Edge.

**Chế độ Nâng cao:** hiện ba ô chọn phụ thuộc nhau, từ trên xuống:

- **Định dạng tệp:** MP4, WebM, MOV hoặc MKV.
- **Codec video:** chỉ liệt kê codec hợp với định dạng đã chọn và máy này mã hoá được (H.264, H.265, VP9, AV1, VP8).
- **Codec âm thanh:** chỉ liệt kê codec hợp với định dạng đã chọn và máy này mã hoá được (AAC, MP3, Opus, FLAC, hoặc PCM không nén cho MOV và MKV), hoặc **Không có âm thanh**. Dự án chưa nạp âm thanh thì ô này bị khoá.

Đổi định dạng thì ứng dụng giữ codec cũ nếu còn hợp, không thì chọn codec đầu danh sách. Định dạng nào máy không mã hoá được video thì không hiện. PCM cho tiếng không nén nên tệp lớn hơn nhiều.

## Chuỗi PNG trong suốt

Muốn ghép phần hình của DAW Visualizer lên video khác (After Effects, Premiere, DaVinci Resolve), chọn **Chuỗi PNG trong suốt** ở đầu hộp thoại. Mỗi khung thành một ảnh PNG có nền trong suốt (màu nền và ảnh nền của khung không được vẽ), đặt tên `tên_1920x1080_30fps_000001.png`, `tên_1920x1080_30fps_000002.png`… theo đúng số khung hình/giây đã chọn.

- **Kèm âm thanh thành tệp .wav:** ghi âm thanh của đúng đoạn xuất thành một tệp `.wav` cùng chỗ, để ghép lại khớp hình.
- Trên Chrome và Edge, bấm **Bắt đầu xuất** rồi chọn một thư mục: ảnh được ghi thẳng vào đó, không chiếm bộ nhớ. Trình duyệt khác nhận một tệp `.zip`; tệp này được giữ trong bộ nhớ tới khi xong, nên hộp thoại cảnh báo khi ước tính vượt 1 GB.
- Dòng ước tính cho biết số ảnh và dung lượng (ước tính dư; thực tế thường nhỏ hơn vì phần trong suốt nén rất tốt).
- Hộp thoại cũng cho biết trình duyệt có mã hoá được video WebM trong suốt (VP9 có alpha) hay không; ứng dụng thử mã hoá thật một khung nhỏ chứ không tin lời báo của trình duyệt. Hiện Chrome, Edge và Firefox đều chưa làm được, nên bản này luôn xuất chuỗi PNG.

Nhập vào After Effects: **File › Import**, chọn ảnh đầu tiên, đánh dấu **PNG Sequence**, rồi đặt tốc độ khung bằng đúng số khung hình/giây đã xuất.

Nếu widget **Ảnh** dùng một ảnh chưa có trong phiên (ví dụ mở preset từ máy khác), hộp thoại báo trước khi xuất; widget đó sẽ trống trong video cho tới khi bạn chọn lại tệp.

## Kiểm tra máy

Nút **Kiểm tra máy này** ở cuối phần cấu hình thử mã hoá thật vài khung hình và một giây âm thanh, rồi cho bạn bản kết quả để chép. Dùng khi xuất không được hoặc khi bạn muốn giúp thử nghiệm: xem [Thử nghiệm xuất video](07-thu-nghiem.md).

## Xuất và hủy

1. Bấm **Bắt đầu xuất**. Trên Chrome và Edge, ứng dụng hỏi nơi lưu tệp trước; video được ghi thẳng xuống ổ đĩa. Firefox và các trình duyệt khác không có tính năng này: video được giữ trong bộ nhớ, và chỉ khi xuất xong mới hiện nút **Lưu tệp** để chọn nơi lưu. Đây là cách hoạt động bình thường, không phải lỗi.
2. Hộp thoại hiện ảnh thu nhỏ của khung đang xuất (cập nhật khoảng hai lần mỗi giây) kèm thẻ ghi phong cách, kích thước, số khung hình/giây và định dạng. Dưới ảnh là thanh tiến độ với phần trăm, số khung và thời gian còn lại ước tính.
3. **Hủy xuất** dừng ngay và không để lại tệp dở. Dự án của bạn không đổi.
4. Nếu việc xuất đứng yên quá lâu (không khung nào xong trong khoảng 10 giây), ứng dụng tự dừng và báo "Việc xuất dừng vì quá lâu không vẽ xong khung nào". Dự án không đổi; thử lại với kích thước nhỏ hơn, ít lớp hơn hoặc một đoạn ngắn hơn. Tệp đang ghi dở có thể còn lại ở nơi bạn đã chọn; hãy xoá nó.

Ở Xem trước, nếu một khung vẽ mất quá 2 giây thì phát bị dừng và hiện dòng báo ở cuối khung. Ẩn bớt lớp hoặc giảm hạt và phát sáng rồi bấm phát lại.

Bấm **Chi tiết kỹ thuật** dưới thanh tiến độ để xem tốc độ (ví dụ 2× nghĩa là nhanh gấp đôi thời gian thực), thời gian vẽ và mã hoá mỗi khung, số mặt phông và codec đang dùng. Dòng thời gian vẽ chuyển vàng và có lời nhắn khi việc vẽ đang chậm dần so với lúc đầu. Nút **Sao chép báo cáo xuất** chép một đoạn văn bản ngắn (không có tên tệp hay nội dung dự án) để bạn dán vào báo cáo lỗi.

Firefox thường xuất chậm hơn Chrome. Một nguyên nhân đã biết là Firefox vẽ chữ chậm dần khi bài dài; ứng dụng đã giảm bớt việc này nên bài dài khoảng 2,5 phút mất cỡ nửa phút trên máy thử, nhưng vẫn chậm hơn Chrome. Việc lưu sau khi xuất xong không phải nguyên nhân.

Trong lúc xuất, hãy để tab này mở. Máy được giữ không tắt màn hình khi trình duyệt cho phép.

Nếu xuất chậm hơn nhiều so với thời gian thực dù máy còn rảnh, hãy báo kèm kết quả của nút **Kiểm tra máy này** và phong cách video đang dùng.

Tệp lớn hơn 1 GB trên trình duyệt không ghi thẳng xuống đĩa được thì ứng dụng cảnh báo, vì có thể thiếu bộ nhớ. Khi đó hãy giảm kích thước hoặc dùng Chrome/Edge.

Nếu khung dùng ảnh hay phông chữ chưa nạp vào phiên (ví dụ mở preset từ người khác mà thiếu tệp), hộp thoại báo trước: ảnh sẽ trống, chữ sẽ vẽ bằng phông mặc định. Nạp tệp ở **Cài đặt** rồi xuất lại nếu muốn đúng như thiết kế.

## Âm thanh trên Linux

Trên Ubuntu, cả Chrome lẫn Firefox hiện báo không mã hoá được AAC. Đây là giới hạn của trình duyệt, chưa có cách khắc phục trong ứng dụng, và chúng tôi chưa thấy thư viện nào cài thêm trên máy giúp được. Ở chế độ Cơ bản, ứng dụng tự hạ xuống một codec khác trong MP4 (thường là Opus), nên tệp vẫn có tiếng. Opus phát được trong Chrome, Firefox, VLC, mpv và các phần mềm dựng mới; phần mềm cũ có thể không mở được tiếng Opus trong MP4. Khi đó dùng chế độ Nâng cao, chọn **MOV** hoặc **MKV** với **PCM** (không nén, tệp lớn nhưng đọc được ở hầu hết nơi).

## Khi có Bản nhạc

Khi khung có widget Bản nhạc mà bản nhạc vẫn đang được viết, hộp thoại báo "Bản nhạc vẫn đang được viết" và chỉ cho bấm **Bắt đầu xuất** khi viết xong, để video không thiếu bản nhạc.

## Chỉ một lần xuất mỗi lúc

Ứng dụng chỉ cho một tab xuất tại một thời điểm. Tab thứ hai báo "Một tab khác đang xuất video" và khoá nút **Bắt đầu xuất** cho tới khi tab kia xong. Lý do: hai lần xuất cùng lúc tranh nhau bộ mã hoá nên cả hai chậm đi nhiều, và nếu cùng lưu vào một tên tệp thì lần xong sau ghi đè lần kia mà không báo.
