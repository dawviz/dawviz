# Dựng: lớp, timeline và keyframe

[Mục lục](README.md) · [English](en/03-editor.md)

Trang này nói nửa còn lại của thẻ **Dựng** ([nửa đầu](02-xem-truoc.md): xem, phong cách video, bài và track). Thẻ Dựng dùng để sắp xếp các khối trên khung video, đổi hình thức nốt và chữ. Mỗi khối (gọi là widget) làm một việc: piano roll, tên bài và nghệ sĩ, bộ đếm nốt, nốt đang phát, thời gian và ô nhịp, hợp âm, thanh tiến độ.

Màn hình có bốn phần: cột **Phong cách video** bên trái, khung video ở giữa, **Thuộc tính widget** bên phải (cao hết màn hình), và panel **Timeline và keyframe** ở dưới khung. Cơ bản mở với Timeline đóng; bấm Ctrl+J hoặc nút ở đầu thanh **Timeline và keyframe** để mở (Nâng cao mở sẵn). Timeline chứa luôn danh sách lớp: mỗi lớp là một hàng, mỗi lúc lớp xuất hiện là một thanh, như timeline của Premiere Pro hay After Effects.

## Đổi cỡ và thu gọn panel

- **Đổi cỡ:** kéo đường ranh giữa hai panel (con trỏ đổi thành mũi tên hai đầu). Nhấp đúp vào đường ranh để về cỡ mặc định. Cũng có thể bấm Tab tới đường ranh rồi dùng phím mũi tên (Shift: bước lớn hơn).
- **Thu gọn:** bấm nút panel ở góc trên của Thuộc tính widget, hoặc nút ở đầu thanh **Timeline và keyframe**. Panel thu gọn còn một dải mỏng; bấm dải đó để mở lại. Phím tắt: Ctrl+B (Phong cách video), Ctrl+Alt+B (Thuộc tính widget), Ctrl+J (Timeline).
- **Timeline cao hay thấp tuỳ ý:** kéo đường ranh phía trên Timeline lên hoặc xuống; kéo được tới khi khung video còn một dải nhỏ.
- **Gấp mục:** bấm tiêu đề một mục (ví dụ **Vị trí và kích thước**) để gấp lại khi không dùng tới, bấm lần nữa để mở. Cột bên phải ngắn đi rất nhiều. Ứng dụng nhớ mục nào đang gấp, kể cả mục Bài và Track.
- **Thu nhỏ khung:** khung xem trước thu nhỏ được tới khoảng 200 px chiều rộng (trước đây dừng ở 280 px), nên khung dọc 9:16 vẫn thu lại được khi bạn mở rộng Timeline hoặc Thuộc tính widget.
- **Tìm thiết lập:** gõ vào ô **Tìm thiết lập…** ở đầu Thuộc tính widget để chỉ giữ các mục và ô có tên khớp, kể cả ô Nâng cao khi đang ở Cơ bản; mục đang gấp tự mở khi có kết quả (xem [Mục lục](README.md)). Esc xoá chữ.
- **Nhóm trong Thiết lập:** thiết lập của nhiều widget được chia thành nhóm có tên (ví dụ **Đường tempo**, **Chớp theo phách**, **Quầng**, **Vạch phát**); bấm tên nhóm để gấp hoặc mở, máy nhớ theo từng loại widget. Nhóm có ô tick hoặc danh sách ở bên phải tên nhóm là công tắc của cả nhóm: tắt (hoặc chọn **Tắt**/**Không**) thì các ô trong nhóm ẩn đi, giá trị vẫn giữ. Ô mà giá trị 0 đã có nghĩa là tắt (như **Phát sáng**) không có công tắc riêng; các ô phụ của nó chỉ hiện khi giá trị lớn hơn 0. Ô không có tác dụng với lựa chọn đang có thì ẩn hẳn (ví dụ **Bán kính vòng** khi Phổ tần đang ở hình Thẳng); chọn lại là ô hiện ra, giá trị vẫn giữ. Ô đang có keyframe luôn hiện. Timeline keyframe dùng cùng các nhóm này.
- Cỡ và trạng thái các panel được nhớ trong trình duyệt này. Màn hình hẹp hơn 1024 điểm thì các panel xếp dọc: khung video và thanh phát, rồi Timeline, Thuộc tính, Phong cách video; cuộn trang để xem tiếp.

## Chọn widget

- Bấm vào widget trên khung, bấm tên nó ở cột lớp của Timeline, hoặc bấm thanh của nó trên Timeline. Widget đang chọn có khung nét đứt màu nhấn trên khung video.
- Ở **Timeline** (tên lớp hoặc thanh lớp): **Shift + bấm** chọn cả dãy lớp, từ lớp bạn bấm gần nhất (không giữ Shift) tới lớp vừa bấm, theo thứ tự các hàng đang thấy; vùng chọn cũ được thay bằng dãy này. **Ctrl/⌘ + bấm** thêm hoặc bớt đúng một lớp. **Ctrl/⌘ + Shift + bấm** cộng cả dãy vào những lớp đang chọn. Khi hàng **Cảnh** đang gộp, các cảnh được tính ở đầu danh sách, theo thời gian. Bằng bàn phím: bấm Tab tới tên lớp rồi Shift+Enter hoặc Shift+Space (sau khi bấm chuột thì Space vẫn là phát/dừng).
- Trên **khung video**: giữ Shift (hoặc Ctrl/⌘) khi bấm để thêm hoặc bớt một widget. Khung không có thứ tự hàng nên Shift ở đây không chọn dãy.
- Bấm giữ trên tên một lớp rồi kéo lên hoặc xuống để chọn cả dãy lớp đi qua. Giữ Shift khi bắt đầu kéo để cộng thêm vào những lớp đang chọn.
- Ctrl+A (⌘A trên Mac) chọn mọi lớp.
- Kéo chuột trên chỗ trống của khung để vẽ một khung chọn: mọi widget chạm khung đó đều được chọn. Giữ Shift để cộng thêm vào những widget đang chọn.
- **Bỏ chọn:** bấm **Bỏ chọn** ở đầu bảng bên phải (khi đang chọn), bấm Esc, bấm vào vùng nền xung quanh khung, hoặc bấm chỗ trống trên Timeline. Cách này dùng được cả khi một widget phủ kín khung, lúc bấm lên khung không bỏ chọn được.

## Thêm, nhân bản, xoá

- **Thêm:** bấm **Thêm** ở góc trên bên trái Timeline rồi chọn loại widget; mỗi loại có ảnh nhỏ xem trước (widget vẽ với dữ liệu mẫu, hiện dần sau khi mở menu; **Bản nhạc** vẽ vài ô nhịp mẫu, hiện chậm hơn một chút lần đầu, còn **Ảnh** là biểu tượng khung ảnh vì chưa có ảnh nào). Widget mới nằm giữa khung, trên cùng các lớp, và được chọn sẵn.
- **Thêm chữ:** mục đầu tiên của menu **Thêm** là **Chữ…**. Nó mở hộp thoại **Thêm chữ** gồm hai nhóm: **Ô chữ** điền sẵn chữ có [chỗ giữ](08-cho-giu.md) (ô trống, tên bài và nghệ sĩ, đếm nốt, thời gian, tempo, giọng, tên hợp âm, tên đoạn, đếm ngược tới đoạn kế tiếp, giọng trưởng hay thứ, giọng kèm độ tin cậy) và **Chữ có phần vẽ riêng** (thời gian có thanh tiến độ, nốt đang phát, hợp âm và dòng nốt, lời bài hát, tên đoạn, ô nhịp và phách, giọng và độ tin cậy, tempo có đường cong). Rê chuột lên một mẫu để xem ảnh trước, bấm một lần là thêm. Esc đóng hộp thoại mà không thêm gì. Với Ô chữ theo mẫu, nút ↺ đưa chữ về như lúc vừa thêm.
- **Chuyển thành Ô chữ:** chọn một lớp chữ cũ (tên bài và nghệ sĩ, bộ đếm nốt, tempo, giọng, tên đoạn) rồi bấm **Chuyển thành Ô chữ** ở mục **Sắp xếp**. Lớp được thay bằng một Ô chữ cùng chỗ, cùng cỡ, cùng khoảng hiển thị và chuyển động; mỗi dòng giữ kiểu chữ của nó; chữ dùng [chỗ giữ](08-cho-giu.md) chung nên hiện như cũ. Rê chuột lên nút để xem phần nào không giữ được (ví dụ nền sáng khi tempo đổi). Loại có phần vẽ riêng (thanh tiến độ, chấm nhịp, dòng nốt, lời đã hát/chưa hát, đường cong tempo) thì nút bị tắt và có dòng lý do bên dưới. Ctrl+Z trả lớp cũ.
- **Nhân bản:** nút nhân bản ở mục **Sắp xếp**, hoặc Ctrl+D (⌘D trên Mac). Bản sao dời xuống một chút để bạn thấy nó.
- **Xoá:** nút thùng rác, hoặc phím Delete. Widget đang khoá không xoá được.

Cả ba việc đều hoàn tác được bằng Ctrl+Z.

## Menu chuột phải

Bấm chuột phải lên một lớp để mở menu của nó: ở tên lớp hoặc thanh lớp trên Timeline, hoặc ngay trên widget ở khung video. Trên Mac có thể giữ Ctrl rồi bấm. Bằng bàn phím: bấm phím Menu hoặc Shift+F10 khi đang ở tên lớp, thanh lớp, khung video hoặc Timeline có lớp đang chọn.

- Bấm lên lớp chưa chọn thì chỉ lớp đó được chọn. Bấm lên một lớp đang chọn thì cả vùng chọn được giữ và lệnh áp cho cả vùng.
- Các mục: **Nhân bản**, **Xoá**, **Tách tại vạch phát**, **Gom precomp**, **Gỡ precomp**, **Chuyển thành Ô chữ**, **Đưa lên trên cùng**, **Lên một bậc**, **Xuống một bậc**, **Đưa xuống dưới cùng**, **Ẩn trong video** / **Hiện trong video**, **Khoá** / **Mở khoá**. Phím tắt ghi cạnh mục.
- Mục mờ là mục không dùng được lúc này. **Gỡ precomp**, **Chuyển thành Ô chữ** và bốn mục thứ tự chỉ dùng khi chọn một lớp. Lớp đã khoá không đổi được: chỉ còn **Mở khoá**.
- Trong menu: ↑ / ↓ để chọn mục, Enter để làm, Esc để đóng.
- Bấm chuột phải vào chỗ không có lớp thì vẫn là menu của trình duyệt.

## Tỉ lệ khung

Bộ chọn **9:16 · 1:1 · 16:9** nằm phía trên khung, cùng một bộ chọn ở mọi chế độ. Đổi tỉ lệ thì mọi khối co giãn theo; sau đó chỉnh lại vị trí ở đây. Là một bước Hoàn tác. Khi dòng phía trên khung hẹp, bộ chọn chỉ còn một nút ghi tỉ lệ đang dùng (ví dụ **16:9 ▾**): rê chuột hoặc bấm vào nút để mở bảng chọn, bấm lại khi bảng đang mở thì bảng vẫn giữ, chọn một mục hoặc nhấn Esc thì đóng.

Ở Nâng cao, khi không chọn widget nào, mục **Cỡ khung** làm giống hộp Cài đặt composition của After Effects:

- **Cỡ:** danh sách cỡ có sẵn (1920×1080, 1280×720, 3840×2160, 1080×1920, 1080×1080, 1080×1350, 1080×1440, 2560×1080). Khi cỡ hiện tại không khớp cái nào, ô hiện **Tuỳ chỉnh**.
- **Rộng** và **Cao:** gõ tuỳ ý (256–4096 điểm).
- **Khoá tỉ lệ** (bật sẵn): đổi Rộng thì Cao đổi theo đúng tỉ lệ hiện tại và ngược lại, làm tròn; chạm giới hạn 256–4096 thì giá trị vừa gõ được kẹp lại để tỉ lệ không lệch. Tắt khoá để đổi từng cạnh riêng. Ô này chỉ là trạng thái của giao diện, không lưu vào preset.
- **⇄ (Đổi ngang/dọc):** hoán Rộng và Cao.
- Bên cạnh hiện tỉ lệ rút gọn, ví dụ 16:9.

Mỗi thao tác là một bước Hoàn tác, và mọi khối co giãn theo như khi đổi tỉ lệ ở bộ chọn.

Nếu một biểu thức hoạt hình bị lỗi, dải "Đã tắt … biểu thức bị lỗi" hiện ở mép trên khung và khung dùng giá trị đang đặt, giống video xuất; bấm **Bật lại** để thử lại (xem trang Widget phân tích, mục Biểu thức).

## Di chuyển, đổi cỡ, xoay

- **Di chuyển:** kéo widget. Hoặc dùng phím mũi tên để dịch 1 điểm, Shift + mũi tên để dịch 10 điểm.
- **Đổi cỡ:** kéo các ô vuông ở góc và cạnh. Giữ Alt để đổi cỡ đều quanh tâm. Khi đổi cỡ, cạnh hút vào mép và nửa khung video, và vào mép, tâm các widget khác.
- **Kéo cạnh chung:** chọn hai widget có cạnh chạm nhau (xếp cạnh nhau hoặc chồng lên nhau theo chiều dọc), trên cạnh chung hiện một tay nắm nhỏ. Kéo nó thì widget này to ra còn widget kia nhỏ lại, tổng kích thước giữ nguyên. Cạnh cũng hút vào mép và nửa khung video; giữ Ctrl (⌘ trên Mac) để tắt hút. Chỉ áp cho widget chưa xoay và chưa khoá. Cả lần kéo là một bước hoàn tác.
- **Xoay:** kéo ô tròn phía trên khung chọn. Góc tự nhảy theo bước 15°; giữ Shift để xoay tự do. Giữ Alt để xoay quanh góc đối diện với góc gần chỗ bạn bấm nhất (góc đó đứng yên). Nhấp đúp ô tròn để về 0°.
- **Đường gióng khi xoay:** kéo một widget đã xoay (góc không phải bội 90°) lại gần widget khác **cùng góc** thì cạnh và tâm của chúng hút vào nhau, đường gióng chạy nghiêng theo cạnh. Giữ Alt khi kéo để tắt.
- **Gõ số chính xác:** ở mục **Vị trí và kích thước**, ô X, Y là toạ độ góc trên bên trái, W và H là chiều rộng, chiều cao. Đơn vị là điểm trên khung thiết kế (khung 1080 điểm rộng thì 540 là chính giữa), không phụ thuộc cỡ màn hình hay độ phân giải video.

Khi chọn nhiều widget, bạn di chuyển và xoay cả nhóm cùng lúc; ô **Xoay cả nhóm thêm** xoay nhóm quanh tâm của nó.

Nếu widget bị kéo ra hẳn ngoài khung, ứng dụng báo **Ngoài khung** vì nó sẽ không có trong video. Bấm **Đưa vào khung** để kéo nó về.

## Căn chỉnh

Mục **Căn chỉnh** có sáu nút: căn mép trái, giữa, phải và mép trên, giữa, dưới.

- Chọn một widget: căn theo khung video, ví dụ đưa widget vào chính giữa khung.
- Chọn nhiều widget: căn theo nhau, ví dụ cho mọi widget thẳng mép trái.
- Chọn từ ba widget trở lên: có thêm hai nút **chia đều** để khoảng trống giữa các widget bằng nhau, theo chiều ngang hoặc chiều dọc. Hai widget ngoài cùng đứng yên.

Widget xoay được căn theo khung bao quanh nó. Widget đang khoá đứng yên.

## Hạt (Particles)

Widget **Hạt** phát ra các hạt nhỏ mỗi khi có nốt. Hạt chỉ phụ thuộc vào thời điểm đang xem, nên tua tới đâu cũng thấy đúng như chạy từ đầu, và xuất video cho đúng cùng hình.

- **Số hạt mỗi nốt**, **Tuổi thọ**, **Tốc độ**, **Hướng bay** (0° là lên trên, tăng theo chiều kim đồng hồ), **Độ toả** (độ rộng quạt bay), **Trọng lực** (dương là rơi xuống, âm là bay lên), **Cỡ lúc đầu** và **Cỡ lúc cuối**.
- **Màu:** theo màu của track phát nốt, hoặc **Một màu**.
- Ở Nâng cao: nốt mạnh sinh nhiều hạt hơn, độ biến thiên tốc độ, **Độ biến thiên cỡ** (0.15.0; mỗi hạt một cỡ riêng, 0 là mọi hạt như nhau), **Hình** (tròn, vuông, **Vòng** là hình tròn rỗng, hoặc **Bokeh**: đĩa mờ trong suốt có viền sáng, như đèn nền mất nét; hoặc **Sao 4 cánh**: lấp lánh nhỏ, dùng được cả với hạt theo nốt; 0.15.0), độ đục, mờ dần, **Phần đời lúc sáng dần** (0.15.0; với Hạt nền: phần tuổi thọ dùng để sáng lên, mặc định 0,15), **Nhấp nháy** và **Tốc độ nhấp nháy (Hz)** (0.15.0; 0 là sáng đều; càng cao thì mỗi hạt càng sáng tối rõ, mỗi hạt một tốc độ và nhịp riêng), phát sáng, **Vị trí xuất phát** (**Tại nốt**: hạt bay ra từ đúng chỗ nốt chạm vạch phát của Piano Roll, như tia lửa; theo cao độ trải trên bề rộng widget; giữa; rải đều, hoặc **Hạt nền** (0.15.0: hạt lơ lửng xuất hiện liên tục, không theo nốt, như tuyết, bụi, bokeh; chỉnh **Số hạt mỗi giây**; hạt bắt đầu ở chỗ bất kỳ trong khung widget, trôi theo Hướng bay, Độ toả, Tốc độ và Trọng lực, mờ vào rồi mờ ra, và dùng một màu). Với "Tại nốt", khung widget Hạt được ẩn trên khung hình (chọn lớp từ cột lớp của Timeline), và hạt không bị cắt theo khung widget: chúng bay trong toàn khung video; không có Piano Roll thì không có hạt) và độ cao xuất phát, **Hạt giống ngẫu nhiên** (đổi để có kiểu rải khác), **Số hạt tối đa cùng lúc** (quá số này thì bỏ hạt cũ nhất).
- Chọn track cho widget ở mục **Track** của **Thiết lập** như các widget khác.

**Ví dụ: tia lửa bay lên từ nốt chạm vạch phát.** Thêm widget Hạt, rồi đặt:

| Thiết lập | Giá trị |
|---|---|
| Vị trí xuất phát | Tại nốt |
| Số hạt mỗi nốt | 8 |
| Tuổi thọ | 1,8 |
| Tốc độ | 200 |
| Hướng bay | 0 (lên trên) |
| Độ toả | 70 |
| Trọng lực | −140 (âm để hạt tiếp tục bay lên) |
| Cỡ lúc đầu / Cỡ lúc cuối | 8 / 0 (nhỏ dần rồi tắt) |
| Màu | Một màu, chọn cam (ví dụ `#ff7a1a`) |
| Phát sáng (Nâng cao) | 0,9 |
| Độ biến thiên tốc độ (Nâng cao) | 0,6 |

**Ví dụ: bầu trời sao (0.15.0).** Vị trí xuất phát: Hạt nền; Tốc độ 0; Trọng lực 0; Tuổi thọ 6–9; Số hạt mỗi giây khoảng 20 (cùng lúc có khoảng 150 sao); Cỡ lúc đầu và cuối 3; Độ biến thiên cỡ 0,8; Nhấp nháy 0,6; màu trắng hơi xanh. Mỗi sao đứng yên, sáng lên, mờ dần rồi tắt, và sao mới hiện ở chỗ khác. Chọn Hình là Sao 4 cánh để có lấp lánh.

Muốn tàn lửa chậm và nhiều hơn: tăng Số hạt và Tuổi thọ, giảm Tốc độ. Muốn tia lửa nhanh: tăng Tốc độ, giảm Tuổi thọ. Trên nền sáng như phong cách Paper, nhớ chọn màu đậm vì mặc định của "Một màu" là trắng. Các bộ hạt dựng sẵn (lửa, khói, sương, tuyết…) sẽ có ở bản sau để bạn khỏi phải tự đặt thông số.

Ô **Chia sẻ thành preset…** ở đầu mục **Thiết lập** của widget Hạt tải về bộ thông số hạt này thành một gói `.dawviz-preset.zip` (cách điền như ở trang Cài đặt). Người nhận mở gói bằng nút **Thêm preset từ tệp** và được một widget Hạt mới.

## Bản nhạc

Widget **Bản nhạc** viết nốt của dự án thành bản nhạc khuông đôi; nốt đang phát sáng và phóng to. Cách dùng và mọi thiết lập: [Bản nhạc](09-ban-nhac.md).

## Ảnh nền

Mục **Ảnh nền** đã bỏ khỏi bảng Thuộc tính: muốn có ảnh phía sau, thêm widget **Ảnh** (nút **Thêm**) rồi kéo xuống dưới cùng trong cột lớp của Timeline. Phiên cũ đã có ảnh nền vẫn hiển thị như trước.

## Camera (Nâng cao)

Khi không chọn widget, ở chế độ **Nâng cao**, bảng Thuộc tính có mục **Camera**: một chiếc máy quay ảo nhìn cả khung (nền và mọi widget).

- **Phóng to** (100–400%), **Dời ngang**, **Dời lên xuống** và **Nghiêng**: đặt tư thế của camera. Mọi ô ở giá trị gốc thì camera tự tắt.
- **Trôi dần từ đầu đến cuối (Ken Burns)**: bật lên rồi đặt tư thế ở cuối. Camera đi chậm từ tư thế đầu sang tư thế cuối trong **Thời gian trôi** (0 là hết cả bài), rồi giữ nguyên. Hợp với ảnh nền phóng chậm.
- **Rung theo nhịp**: mỗi **Rung mỗi** phách (hoặc giây), camera giật một cú rồi lắng dần. **Độ rung** từ 0 đến 100%.

Khung ở thẻ **Dựng** luôn vẽ **không** có camera, để khung chọn và tay nắm nằm đúng chỗ widget. Video xuất có camera. Mỗi lần chỉnh một ô là một bước **Hoàn tác**.

## Ảnh

Widget **Ảnh** (thêm từ **Thêm** ở góc trên bên trái Timeline) vẽ một ảnh của bạn lên khung, ví dụ logo hay hình nhân vật. Ở mục **Thiết lập**, bấm **Chọn tệp ảnh…** để thêm PNG, JPEG, WebP, GIF (lấy khung đầu) hoặc SVG; ảnh đã thêm hiện trong ô **Ảnh** để dùng lại cho widget khác. **Cách khớp**: **Vừa khung** (thấy trọn ảnh), **Phủ kín** (cắt phần thừa) hoặc **Kéo giãn**.

Mỗi tệp tối đa 20 MB, ảnh tối đa 8192 px ở cạnh dài, cả phiên tối đa 200 MB. Ứng dụng nhận ra loại tệp từ nội dung chứ không từ đuôi. SVG có script, trình xử lý sự kiện hoặc liên kết ra ngoài bị từ chối. Cùng một tệp thêm hai lần chỉ được giữ một bản.

**Sprite sheet** (Nâng cao): ảnh gồm nhiều khung xếp theo lưới. Đặt **Số cột sprite**, **Số hàng sprite**, **Số khung dùng** và **Khung mỗi giây**; widget chạy lần lượt các khung (đọc theo hàng) từ lúc widget bắt đầu hiện, **Lặp lại** hoặc dừng ở khung cuối. Tắt **Làm mượt khi phóng** cho ảnh pixel art.

Lớp **Hình** (cũng ở **Thêm**) vẽ hình học không cần tệp: **Chữ nhật** (có **Bo góc**), **Elip**, **Đa giác**, **Sao** (**Số cạnh / số cánh**, **Bán kính trong**), **Đường thẳng** và **Đường tự do** (đường vẽ bằng Bút hoặc Cọ, xem mục dưới). Mục **Tô và viền** có **Màu tô**, **Màu viền**, **Độ dày viền** và ở Nâng cao **Đầu nét**, **Góc nối**. Mục **Cắt nét** chỉ vẽ một phần đường viền: **Cắt nét · Đầu** và **Cắt nét · Cuối** từ 0 tới 1 theo độ dài đường, **Cắt nét · Dời** quay phần được vẽ quanh hình kín. Ví dụ: Elip chỉ có viền, gắn **Cắt nét · Cuối** **Theo nhạc** vào **Tiến độ bài** là một vòng tiến độ; Đường thẳng làm vậy là thanh tiến độ. Tạo keyframe cho **Cắt nét · Cuối** từ 0 lên 1 thì nét tự vẽ dần. **Đa giác**, **Sao** và **Đường tự do** khép kín có ô **Bo góc** riêng: góc thành cung tròn, và **Cắt nét** đi theo đường đã bo. Viền nét đứt (đặt trong preset) có thêm ô **Dời nét đứt**: tạo keyframe hoặc gắn **Theo nhạc** cho ô này thì nét đứt chạy dọc đường. Mục **Phát sáng** làm hình toả sáng (hình tự thu vào để nét và quầng sáng không bị cắt ở mép). Mục **Lặp** nhân hình thành **Lưới**, **Quanh tâm** (hoa văn) hoặc **Nhân bản dồn**: mỗi bản sau lấy bản trước rồi dời thêm **Dời mỗi bản · Ngang/Dọc**, xoay thêm **Xoay mỗi bản** và đổi cỡ theo **Tỉ lệ mỗi bản (%)** quanh tâm hình, nên xoay kèm dời ra hình xoắn, tỉ lệ dưới 100 ra các hình lồng nhau. **Số bản** tối đa 64, **Cỡ bản gốc** thu nhỏ hình gốc để các bản có chỗ trong khung lớp (phần ra ngoài khung bị cắt), **Độ đục bản cuối** (và **Độ đục bản đầu** ở Nâng cao) làm các bản mờ dần. Tạo keyframe cho **Xoay mỗi bản** để hình xoắn chuyển động. Mọi ô số và màu của Hình gắn **Theo nhạc** được, ví dụ độ phát sáng theo **Âm trầm của âm thanh** hay **Nốt trầm vừa chạm**; kết hợp với **Hoà trộn: Cộng sáng** để ánh sáng cộng dồn trên nền tối.

### Bút và Cọ

Thanh công cụ ở trên khung (cạnh nút đổi tỉ lệ) có **Chọn** (V), **Bút** (P), **Cọ** (B), **Chữ nhật** (M) và **Elip** (L). Khi đang dùng một công cụ vẽ, cạnh thanh có **Màu nét**, **Màu tô** (để độ trong suốt 0 thì không tô) và **Độ dày nét** cho hình vẽ tiếp theo; vẽ xong thì đổi màu, độ dày và mọi thứ khác ở cột phải như mọi lớp Hình.

- **Cọ:** kéo chuột để vẽ tự do. Thả chuột thì nét được làm gọn và làm trơn. Vẽ một vòng về gần điểm đầu thì đường tự khép.
- **Bút:** nhấp để đặt điểm; nhấp rồi kéo để uốn cong (kéo ra tay nắm). Nhấp lại điểm đầu để khép đường. Enter, Esc hoặc nhấp đúp để kết thúc đường hở; Backspace bỏ điểm vừa đặt.
- **Chữ nhật**, **Elip:** kéo để vẽ (giữ Shift cho hình vuông, hình tròn). Vẽ xong thì về công cụ **Chọn**.
- Đang chọn một lớp **Đường tự do** thì nét mới được thêm vào lớp đó, khung lớp tự nới cho vừa. Bấm **Lớp mới** trên thanh công cụ để nét tiếp theo thành một lớp riêng (ví dụ mắt trái, mắt phải), rồi gom bằng Ctrl+G nếu muốn. Lớp đang xoay, có widget cha, có chuyển động hoặc có hoạt hình vị trí, cỡ, tỉ lệ thì nét mới luôn thành lớp mới.
- **Sửa điểm:** nhấp đúp một lớp Đường tự do. Kéo điểm vuông để dời điểm (tay nắm đi theo), kéo điểm tròn để uốn (giữ Alt để chỉ kéo một bên tay nắm), Delete xoá điểm đang chọn, Esc hoặc nhấp ra ngoài để thoát.

Mỗi nét, mỗi hình và mỗi lần kéo điểm là một bước hoàn tác (Ctrl+Z).

## Phổ tần (Spectrum)

Widget **Phổ tần** vẽ các cột nhảy theo âm thanh. Cần nạp âm thanh ở mục **Bài** (sau khi nạp, ứng dụng mất vài giây để phân tích; trong lúc đó và khi chưa có âm thanh, các cột nằm ở độ cao thấp nhất để bạn vẫn thấy chỗ đặt). Phổ đi theo **Offset âm thanh** của dự án.

Thiết lập chia thành các nhóm **Kiểu**, **Hình học**, **Cột**, **Đỉnh**, **Màu** và **Phản hồi**, và chỉ hiện những ô có tác dụng với kiểu đang chọn: **Đồng hồ** (đỉnh/RMS) luôn nằm theo đường thẳng nên không có **Hình dạng**, **Bán kính vòng**, **Góc bắt đầu**; **Đảo chiều tần số**, **Thang tần số**, dải tần, **Bám lên** và **Rơi xuống** chỉ có ở Cột, Vùng, Đường, Chấm; **Chuyển màu** (theo tần số) chỉ có ở Cột, Chấm và Đồng hồ; **Đối xứng** của hình Tròn chỉ có ở kiểu Cột.

**Kiểu** chọn cách vẽ: **Cột** (mặc định), **Vùng** (tô phần dưới đường phổ), **Đường**, **Chấm**, **Dao động ký** (dạng sóng tức thời trong **Khoảng thời gian** vài chục mili giây), **Sóng âm** (toàn bài, phần đã phát đổi sang **Màu phần đã phát / giữ đỉnh**, có vạch phát) và **Đồng hồ** (đỉnh/RMS: hai thanh mức âm, vạch giữ đỉnh khoảng 1,5 giây). Với Cột và Chấm, bật **Chấm đỉnh rơi chậm** (ô tick ở tiêu đề nhóm **Đỉnh**) để mỗi cột có một đỉnh ở mức cao nhất vừa qua rồi rơi dần. Khi bật, **Hình đỉnh** chọn **Vạch** (vạch mảnh ngang cột, mặc định) hoặc **Chấm** (chấm tròn lơ lửng trên đầu cột, như máy đo phổ cổ điển). Ở Nâng cao: **Tốc độ rơi**; **Giữ đỉnh (giây)** để đỉnh đứng yên một lúc rồi mới rơi; **Gia tốc rơi** để đỉnh rơi nhanh dần (0 là rơi đều); **Màu đỉnh** (bỏ chọn thì đỉnh cùng màu cột). Các ô này ẩn khi tắt Chấm đỉnh rơi chậm. Ở Nâng cao, **Thang tần số** chọn Log, Tuyến tính hoặc Mel.

**Cột kiểu LED** (kiểu **Cột**, nhóm **Cột**): đặt **Số ô mỗi cột** (1 đến 64; 0 là cột liền) để mỗi cột thành một chồng ô nhỏ; **Khe giữa các ô** chỉnh khoảng hở. Ô tính trên cả **Độ cao cột**, nên các cột thẳng hàng với nhau; ô dưới cùng luôn sáng. Khi bật **Đối xứng** (trừ hình Tròn), mỗi phía của đường dùng một nửa độ cao. Ở nhóm **Màu**, **Màu ô** chọn **Theo cột** hoặc **Theo hàng** (đổi màu từ dưới lên: **Màu**, **Màu giữa** (bỏ chọn thì chỉ hai màu), **Màu trên cùng**). **Chấm đỉnh rơi chậm** dùng được và nằm ngay trên ô cao nhất vừa đạt. Khi chia ô thì không có **Ảnh cột** và **Độ cao khi lặng**.

**Cột rơi** (Cột, Vùng, Đường, Chấm; nhóm **Phản hồi** ở Nâng cao): đặt **Tốc độ rơi của cột** lớn hơn 0 để cột lên theo **Bám lên** rồi rơi đều xuống, thay cho **Rơi xuống**; **Gia tốc rơi của cột** làm cột rơi nhanh dần.

**Nguồn** (Cột, Vùng, Đường, Chấm): **Âm thanh** (mặc định) hoặc **Nốt**. Với **Nốt**, không cần nạp âm thanh: **Mỗi cột một** chọn **Track** hoặc **Phím** (từ phím thấp nhất đến cao nhất có nốt), độ cao cột theo cường độ nốt đang vang, lên trong thời gian **Bám lên** và xuống trong **Rơi xuống** sau khi nốt dứt. Muốn chỉ lấy vài track, chọn ở **Track** (Nâng cao). Khi đó không có **Số cột**, **Thang tần số**, dải tần và **Mức sàn/trần**.

Có bốn hình dạng, chọn ở **Hình dạng** trong mục **Thiết lập**:

- **Thẳng:** các cột xếp dọc theo một đường, tần số thấp ở đầu đường. **Góc** xoay đường theo mọi góc từ -360° đến 360° (0° là nằm ngang, tăng theo chiều kim đồng hồ; 90° là đứng, tần số thấp ở trên). **Chiều dài đường** và **Độ cao cột** là kích thước của hình; cả hình luôn nằm giữa khung widget.
- **Tròn:** các cột toả ra quanh tâm khung. **Bán kính vòng** là bán kính vòng trong, **Độ cao cột** là độ dài tối đa của cột. **Góc bắt đầu** (Nâng cao) xoay vị trí cột đầu tiên, tính từ đỉnh theo chiều kim đồng hồ.
- **Xoắn ốc:** các cột nằm trên một đường xoắn quanh tâm khung, tần số thấp ở trong, cao ở ngoài, cách đều nhau theo đường xoắn. **Bán kính vòng** là bán kính chỗ bắt đầu (trong), **Bán kính ngoài** là chỗ kết thúc, **Số vòng** là số vòng xoắn (0,25 đến 20). **Góc bắt đầu** (Nâng cao) xoay cả đường xoắn.
- **Đường vẽ:** các cột mọc dọc theo một đường cong do bạn vẽ. Vẽ đường bằng **Bút** trên khung (thành một lớp Hình), chọn lại widget Phổ tần rồi chọn lớp đó ở **Lấy đường từ lớp** (ngay dưới phần Thiết lập): Phổ tần chép đường ấy và đặt khung trùng khung lớp Hình, nên cột nằm đúng chỗ bạn vẽ; sau đó có thể ẩn hoặc xoá lớp Hình. Chép xong, sửa lớp Hình không đổi Phổ tần; muốn cập nhật thì chọn lại. Chưa chọn đường thì Phổ tần dùng một đường cong mẫu. Cột mọc về phía bên trái theo chiều vẽ (vẽ từ trái sang phải thì cột mọc lên).

Kiểu **Đồng hồ đỉnh/RMS** luôn vẽ theo đường thẳng. Các kiểu khác chạy được với cả bốn hình; ở Xoắn ốc và Đường vẽ, **Đối xứng** cho cột mọc về hai phía của đường.

Với kiểu **Cột** và **Sóng âm cả bài**, **Ảnh cột** (nhóm **Cột**) vẽ mỗi cột bằng một ảnh của phiên thay cho màu: chọn ảnh đã nạp hoặc bấm nút để nạp ảnh mới. **Cách đặt ảnh**: **Kéo giãn** (cả ảnh giãn theo độ cao cột) hoặc **Lặp lại** (ảnh giữ tỉ lệ theo bề rộng cột, xếp chồng từ chân cột lên đỉnh). Khi có ảnh, **Độ bo tròn** ẩn đi; với Sóng âm cả bài, phần chưa phát mờ đi một nửa. Ảnh thiếu trong phiên thì cột vẽ bằng màu như thường.

Chung cho mọi hình: **Số cột** (8 đến 256), **Màu**. Ở Nâng cao còn có:

- **Đối xứng:** hình thẳng thì cột mọc về hai phía của đường; hình tròn thì hai nửa vòng đối xứng trái phải.
- **Đảo chiều tần số**, **Chuyển màu** theo tần số (từ **Màu** sang **Màu tần số cao**), bề rộng cột, độ bo tròn, **Độ cao khi lặng**.
- **Tần số thấp nhất/cao nhất** (thang log): chỉ lấy một dải tần.
- **Bám lên** và **Rơi xuống** (mili giây): cột lên nhanh và rơi chậm cho mượt. Đặt 0 thì cột nhảy tức thì.
- **Mức sàn** và **Mức trần** (dB): âm nhỏ hơn sàn thì cột thấp nhất, lớn hơn trần thì cột cao nhất. Nhạc yên tĩnh thì nâng sàn lên hoặc hạ trần xuống để cột nhảy rõ hơn.
- **Độ đục** và **Phát sáng**.

Muốn một hình khác góc, kéo tay nắm xoay cả widget cũng được; **Góc** ở đây xoay đường mà không xoay khung.

## Nét tay

**Piano Roll**, **Hình**, **Phổ tần** (kiểu **Đường** và **Dao động ký**) và **Khung ô** có nhóm **Nét tay** ở **Thiết lập**, giống [Bản nhạc](09-ban-nhac.md):

- **Nét run tay**: khung nốt, đường viền của hình, đường phổ và khung ô lượn nhẹ như vẽ tay; 0 là tắt. Nền và viền rung cùng nhau.
- Ở Nâng cao: **Số lần nét đổi mỗi giây** (0 là đứng yên; 8 đến 12 cho cảm giác hình vẽ đang "sống") và **Hạt giống nét run** (đổi để có kiểu run khác).

Cùng hạt giống thì khung và video xuất giống hệt nhau.

## Vectorscope (0.15.0)

Widget **Vectorscope** vẽ hình **lập thể trái/phải** của âm thanh: mỗi mẫu là một điểm, nên nhạc mono hiện thành một đường thẳng đứng, tiếng chỉ ở tai trái nghiêng về trái, chỉ ở tai phải nghiêng về phải, và tiếng càng rộng thì hình càng toả ra hai bên. Cần nạp âm thanh stereo ở mục **Bài** (tệp mono cho đường thẳng đứng). Chưa có âm thanh thì widget không vẽ gì ngoài **Khung vuông** và **Trục chữ thập** nếu bạn bật. Hình đi theo **Offset âm thanh** của dự án và luôn nằm trong khung vuông ở giữa widget.

Thiết lập chia thành các nhóm **Kiểu**, **Màu** và **Khung**:

- **Kiểu:** **Đường** nối các mẫu bằng nét liền, **Chấm** chỉ chấm từng mẫu. **Độ dài vệt (ms)** (10 đến 500, mặc định 60) là đoạn âm thanh vừa qua được vẽ; phần cũ mờ dần. **Độ khuếch đại** (0,5 đến 8, mặc định 2) phóng hình to ra; ở 1 một tiếng mono đầy thang chạm mép khung.
- **Màu** (Nâng cao có thêm): **Màu**, **Độ dày nét** (với Chấm là cỡ chấm), **Độ đục**, **Phát sáng**.
- **Khung** (Nâng cao): **Khung vuông** vẽ viền mảnh, **Trục chữ thập** vẽ hai trục mờ.

Hai chỗ giữ mới dùng được trong mọi ô chữ: `{correlation}` (hệ số tương quan trái/phải trong 400 ms gần nhất, từ −1 tới 1: 1 là mono, 0 là hai kênh độc lập hoặc im lặng, −1 là ngược pha) và `{width}` (độ rộng stereo từ 0 tới 1: 0 là mono, 0,5 là chỉ một kênh, 1 là ngược pha), đều hai chữ số thập phân; xem [Chỗ giữ](08-cho-giu.md).

## Hành lang phím

Widget **Hành lang phím** vẽ mỗi phím đàn một cột. Nốt vang thì cột dâng lên, nốt càng mạnh cột càng cao; hết nốt thì cột hạ dần. Phía sau là các bản nhỏ và mờ dần lùi về một điểm, tạo cảm giác chiều sâu. Widget chỉ cần nốt của dự án, không cần âm thanh. Hai nốt cùng một phím thì nốt mạnh hơn quyết định độ cao và màu.

- **Dải cao độ:** **Vừa các nốt** lấy đúng khoảng nốt có trong bài, **Tự đặt** chọn **Nốt thấp nhất (MIDI)** và **Nốt cao nhất (MIDI)**.
- **Cột:** **Bề rộng cột**, **Soi gương trên dưới** (cột mọc cả lên và xuống từ đường giữa), **Chỉ vẽ viền**. Ở Nâng cao: **Độ cao khi lặng** (0 là phím lặng không vẽ).
- **Màu:** **Tô màu theo** **Track**, **Cao độ**, **Cường độ** hoặc **Một màu**. Với Cao độ và Cường độ, màu chạy từ **Màu** tới **Màu hai**. **Màu mũ đỉnh** là vạch nhỏ ở đỉnh cột (bỏ chọn để tắt). Ở Nâng cao: **Độ đục**, **Phát sáng** (chỉ bản trước cùng).
- **Chiều sâu:** **Số bản theo chiều sâu** (1 là phẳng, tối đa 24), **Cỡ mỗi bản tiếp theo**, **Điểm tụ, ngang** và **Điểm tụ, dọc** (0 là mép trái hoặc trên, 1 là mép phải hoặc dưới), **Mờ theo khoảng cách**.
- **Phản hồi** (Nâng cao): **Bám lên** và **Rơi xuống** chỉnh cột lên và hạ nhanh hay chậm.

Muốn chỉ lấy một số track thì mở Nâng cao và chọn ở phần Track.

## Đường cong

Widget **Đường cong** vẽ một đường hình học và luôn co đường cho vừa khung của widget.

- **Đường cong:** **Phương trình** có **Hoa hồng**, **Lissajous**, **Harmonograph**, **Hypotrochoid**, **Epitrochoid**, **Xoắn ốc**, **Con bướm**, **Nút xuyến**. Các ô bên dưới đổi tên theo phương trình (ví dụ **Số cánh**, **Tần số ngang**, **Khoảng cách bút**); ô nào phương trình không dùng thì ẩn. Ở Nâng cao: **Số điểm** (nhiều điểm thì đường mịn hơn).
- **Hình theo** (chỉ Hoa hồng, Lissajous, Harmonograph): **Thiết lập** vẽ theo các ô số; **Hợp âm** đổi hình theo hợp âm đang vang. Hoa hồng có số cánh bằng số tên nốt khác nhau; Lissajous và Harmonograph lấy hai tần số từ quãng của hai nốt đầu tiên trên nốt trầm. **Thời gian chuyển hình (ms)** chỉnh đường biến sang hình mới nhanh hay chậm. Lúc im lặng, hình gần nhất được giữ lại; trước nốt đầu tiên, đường vẽ theo các ô số. Muốn chỉ lấy một số track thì mở Nâng cao và chọn ở phần Track.
- **Phản hồi:** **Xoay (°/giây)**, **Độ co giãn** và **Co giãn theo** **Phách** (nở ra ở đầu mỗi phách) hoặc **Độ to** (cần có âm thanh).
- **Tô và nét:** màu tô, màu và độ dày nét, **Độ dài vạch đứt** và **Khoảng giữa vạch** (cả hai bằng 0 là nét liền), **Tốc độ nét đứt** cho nét chạy dọc đường.
- **Cắt nét** và **Phát sáng:** giống lớp Hình. Cho cắt nét chạy theo thời gian thì đường hiện dần như đang được vẽ.

## Nốt chủ

Khi không chọn widget nào, mục **Nốt chủ** cho bạn chọn nốt chủ của bài (C đến B). Có nốt chủ thì số liệu `{bass}` hiện **bậc** của nốt bass (1, ♭2, 2, … 7); chưa đặt thì hiện tên nốt.

## Chuyển động

Chọn widget rồi mở mục **Chuyển động** để cho nó hiệu ứng vào, hiệu ứng ra và một chuyển động lặp theo nhịp. Dùng được cho mọi loại widget. Chi tiết ở [Widget phân tích](10-phan-tich.md#chuyển-động-cho-mọi-widget).

## Hiệu ứng

Chọn widget rồi mở mục **Hiệu ứng** để chỉnh cả lớp một lần: **Làm mờ**, **Độ sáng**, **Tương phản**, **Bão hoà màu**, **Xoay màu**, **Tối góc** (phủ đen từ rìa vào tâm trong khung của widget) **Loé sáng theo nhịp** (độ sáng bật lên ở đầu mỗi phách rồi tắt dần; chỉnh **Độ loé** và **Loé mỗi**) và **Phản chiếu** (0.15.0: bản lật dọc của cả lớp hiện ngay dưới mép dưới widget, mờ dần; chỉnh **Độ đục**, **Độ dài** theo phần chiều cao widget và **Khoảng cách** tới mép dưới, số âm thì chồng lên widget). Với lớp đang xoay, bản phản chiếu vẫn lật theo chiều dọc màn hình, quanh mép dưới của hộp bao lớp. Mọi ô ở giá trị gốc thì widget không có hiệu ứng. Dùng được cho mọi loại widget; mỗi lần chỉnh một ô là một bước **Hoàn tác**.

Trình duyệt không vẽ được làm mờ và bộ lọc màu (Safari) sẽ bỏ qua chúng và mục này có lời báo; tối góc, loé sáng và phản chiếu vẫn chạy. Muốn độ sáng hay độ mờ đổi theo thời gian hoặc theo nhạc, nhờ AI agent hoặc sửa preset để animate `effects.brightness`, `effects.blur`… (xem [AI agent](11-ai-agent.md)).

## Nhân bản và vệt (Nâng cao)

Ở chế độ **Nâng cao**, mục **Nhân bản và vệt** (sau **Hiệu ứng**) vẽ thêm nhiều bản của cả lớp.

- **Nhân bản lớp:** bật để có nhiều bản. **Kiểu xếp**: **Lưới** (đặt **Số cột**, **Số hàng**, **Khe ngang**, **Khe dọc** giữa các bản), **Vòng** (**Số bản** xếp đều trên vòng tròn **Bán kính** quanh điểm neo của lớp, bắt đầu ở **Góc bắt đầu**, 0° là phía trên; **Xoay bản theo vòng** cho mỗi bản quay theo chỗ của nó), **Hàng** (mỗi bản dời **Dời X**, **Dời Y**, xoay **Xoay mỗi bản**, đổi cỡ **Cỡ mỗi bản** so với bản trước, nên có thể thành đường xoắn). Tối đa 64 bản.
- **Trễ mỗi bản:** mỗi bản chạy chậm hơn bản trước bấy nhiêu giây (hoạt hình, chuyển động, gắn nhạc đều lệch theo). **Thứ tự trễ**: **Lần lượt**, **Ngược lại**, **Từ giữa** ra hai đầu, **Ngẫu nhiên** (đổi **Số ngẫu nhiên** để có thứ tự khác; lần nào phát cũng giống nhau).
- **Độ đục bản cuối**, **Cỡ bản cuối:** các bản đổi dần từ bản đầu tới bản cuối. Bỏ ô **Vẽ bản đầu tiên** thì bản nằm đúng chỗ lớp gốc không được vẽ.
- **Vệt:** vẽ thêm các bản của lớp ở vài khoảnh khắc trước đó, mờ dần, như vệt sáng đuôi sao chổi. **Số vệt** (tối đa 16), **Cách nhau** (giây giữa hai vệt), **Độ mờ dần** (mỗi vệt giữ bấy nhiêu phần trăm độ đục của vệt trước), **Vẽ vệt trên lớp** (mặc định vệt nằm sau lớp). Dùng chung được với nhân bản: mỗi bản có vệt riêng.

Các bản dùng cùng **Hoà trộn**, **Hiệu ứng** và **Mặt nạ** của lớp. Chọn một lớp precomp thì cả precomp được nhân. Lớp đang làm mặt nạ và hạt xuất phát từ nốt không nhân bản được (mục báo). Mỗi khung vẽ thêm tối đa 256 lần cho mọi lớp cộng lại; quá thì các bản thừa không vẽ và mục báo. Ô số có nút nốt nhạc (**Gắn nhạc nhanh**) như ở mục **Thiết lập**; hoạt hình của chúng nằm trong nhóm **Nhân bản và vệt** ở Timeline. Trong biểu thức, `clone.index` là số thứ tự của bản (0 là bản đầu), `clone.count` là số bản, `echo.index` là số thứ tự của vệt. Mỗi lần chỉnh một ô là một bước **Hoàn tác**.

## Timeline và keyframe

Panel **Timeline và keyframe** dưới khung có hai tầng. Thanh tiêu đề cho biết bạn đang ở đâu, ví dụ **Timeline chính › Mở đầu › Keyframe · Hợp âm**; bấm một mục trong đó để quay lên.

### Tầng 1: timeline lớp

Bên trái là cột lớp, bên phải là thước thời gian và các thanh. Mỗi thanh là một khoảng thời gian lớp đó hiện trong video. Lớp hiện suốt bài có một thanh dài hết bài.

- **Thước hai dòng:** dòng trên là vị trí nhạc (số ô nhịp, phóng to thì hiện cả phách như `12.3`, theo tempo của bài), dòng dưới là thời gian.
- **Phase và Nhạc luôn ở trên:** hàng Phase và hàng Nhạc (mã vạch) dính dưới thước khi cuộn danh sách lớp; mở Nhạc ra thì chỉ hàng tóm tắt dính, các hàng track cuộn cùng lớp.
- **Vào precomp thì tự phóng tới đó:** mở một precomp, Timeline thu phóng và cuộn tới đoạn lớp COMP hiện, chừa khoảng trống hai bên. Thoát (Esc hoặc thanh đường dẫn) thì trả lại mức thu phóng và vị trí cũ.
- **Nút › trên thanh:** thanh của lớp COMP có nút › ở đầu phải để mở precomp (cũng như nhấp đúp thanh hoặc nút › ở cột lớp).

- **Dời thanh:** kéo giữa thanh. Mọi lớp đang chọn cùng dời. Keyframe của lớp đi theo thanh, nên chuyển động vẫn bắt đầu đúng lúc lớp xuất hiện.
- **Cắt mép:** kéo mép đầu hoặc mép cuối thanh. Keyframe đứng yên. Kéo mép cuối tới hết bài thì lớp hiện tới hết bài. Đang chọn nhiều lớp thì mép cùng phía của mọi lớp đang chọn dời theo cùng một khoảng.
- **Hiện dần / ẩn dần:** kéo ô vuông nhỏ ở góc trên đầu hoặc cuối thanh (hiện khi rê chuột hoặc khi lớp đang chọn).
- **Tên thanh dính mép:** khi cuộn hoặc phóng to Timeline mà đầu thanh đã ra khỏi màn hình, tên lớp vẫn hiện ở mép trái vùng nhìn cho tới hết thanh.
- **Bắt dính:** khi kéo, thanh bám vào vạch phát, mép các thanh khác, phase, chỗ đổi hợp âm (khi làn Nhạc đang mở) và phách của bài. Khi cắt mép, thanh còn bám vào **độ dài** của thanh khác: nhãn "= Tiến độ (0:12)" nghĩa là lúc đó hai lớp dài bằng nhau. Giữ Alt để tắt.
- **Làn Nhạc:** khi đóng, làn **Nhạc** vẽ nốt của cả bài thành các vạch mảnh (chỉ track đang hiện), để thấy chỗ nào nhạc dày, chỗ nào thưa. Bấm **Nhạc** dưới làn Phase để hiện làn hợp âm và một làn nốt cho mỗi track, giúp căn thanh theo nhạc. Mỗi hàng track chỉnh được như danh sách Track ở bảng Thuộc tính, và sửa ở đây thì danh sách đó đổi theo:
  - **Đổi thứ tự:** kéo tay nắm sáu chấm lên hoặc xuống, hoặc bấm vào tay nắm rồi Alt+Lên / Alt+Xuống.
  - **Đổi màu:** bấm chấm màu để mở bộ chọn màu. Nốt của track trên làn đổi màu theo.
  - **Ẩn / solo:** bấm mắt để ẩn track, bấm **S** để chỉ hiện các track solo. Track đang ẩn vẫn còn hàng (làn trống, tên gạch ngang) để bạn bật lại.
  - **Khoá:** ổ khoá ở cuối hàng (xem **Khoá track** bên dưới).
  - **Kéo qua nhiều track:** bấm giữ rồi kéo dọc qua cột mắt, cột **S** hoặc cột khoá để đổi nhiều track cùng lúc. Cả lần kéo là một bước hoàn tác.
  - **Hàng Tất cả track** (ngay dưới tiêu đề **Nhạc**): mắt hiện hết trước rồi mới ẩn hết; **S** bỏ hết solo (mờ đi khi chưa có track nào solo); ổ khoá khoá hoặc mở khoá mọi track. Track đang khoá đứng yên.
  - **Hoàn tác:** mỗi lần đổi là một bước hoàn tác (Ctrl+Z).
- **Hàng trượt khi đổi thứ tự:** khi bạn đổi thứ tự lớp hoặc track, các hàng trượt nhẹ tới chỗ mới thay vì nhảy. Nếu máy đặt chế độ giảm chuyển động thì các hàng đổi chỗ ngay.
- **Hàng Cảnh:** khi có từ hai lớp precomp (cảnh) mà mỗi lớp phủ dưới 90 % bài và nối nhau theo thời gian, Timeline gộp chúng vào MỘT hàng tên **Cảnh** (kèm số cảnh) ngay dưới hàng Nhạc. Các thanh trong hàng đó chọn, dời, cắt mép, nhấp đúp để mở và nút › hoạt động y như khi mỗi cảnh một hàng; hàng riêng của chúng được ẩn đi. Hai cảnh chồng nhau một đoạn ngắn ở chỗ chuyển cảnh (dưới nửa cảnh ngắn hơn) vẫn ở hàng này, một cảnh ở nửa trên, cảnh kia ở nửa dưới. Bấm chữ **Cảnh** để chọn mọi cảnh. Bấm **Tách hàng** để mỗi cảnh về hàng riêng, bấm **Gộp hàng** để gộp lại. Hàng gộp xếp cảnh theo thời gian; khi tách, mỗi cảnh về đúng chỗ của nó trong chồng lớp (lớp ở trên vẽ đè lên lớp ở dưới, kéo hàng lên xuống để đổi), kèm số thứ tự theo thời gian trước tên và một vạch mảnh ở mép trái để dễ tìm. Phím ↑ / ↓ vẫn đi qua từng cảnh theo thứ tự lớp. Kéo một ô phong cách từ cột Phong cách video thả lên thanh một cảnh (ở hàng Cảnh hoặc ở hàng riêng của lớp precomp) để áp phong cách đó cho cảnh ấy; thanh đang kéo qua có viền nét đứt. Thả vào chỗ trống của Timeline (không trúng thanh precomp) thì hộp thoại **Đặt vào đoạn bài** hỏi phase và khoảng thời gian rồi thêm một cảnh mới mang phong cách đó (xem [trang Dựng](02-xem-truoc.md)). Cảnh nào chồng dài với cảnh khác, nằm trong cảnh khác, hoặc phủ gần cả bài, vẫn ở hàng riêng.
- **Cắt mỗi…:** nút mũi tên nhỏ cạnh nút kéo cắt. Chọn lớp rồi chọn **1 phách**, **2 phách**, **1 ô nhịp**, **2 ô nhịp** hoặc **4 ô nhịp**: mỗi lớp đang chọn bị cắt tại mọi vạch lưới nhạc nằm trong thanh của nó (như Ctrl+K cho từng vạch). Lớp precomp vẫn dùng cùng precomp, bản sao giữ liên kết preset như Ctrl+K và được chọn sau khi cắt; cả lệnh là một bước hoàn tác.
- **Cảnh từ phase:** nút kéo cắt cạnh nút tạo phase từ marker ở hàng Phase. Mọi lớp precomp được cắt tại mỗi mốc phase nằm trong chúng, để mỗi phase bắt đầu một cảnh. Bấm được khi đã có phase và có lớp precomp; một bước hoàn tác.
- **Tách lớp tại vạch phát:** đặt vạch phát lên thanh, chọn lớp rồi bấm Ctrl+K (hoặc nút kéo cắt ở góc trên bên trái). Lớp thành hai lớp nối nhau: lớp gốc giữ phần trước, bản sao (nằm ngay trên) giữ phần sau. Mỗi lớp có keyframe riêng và chỉnh độc lập.
- **Đưa thanh tới vạch phát:** `[` đưa đầu thanh tới vạch phát, `]` đưa cuối thanh tới vạch phát (cả thanh dời theo). Alt+`[` và Alt+`]` cắt đầu hoặc cuối thanh tại vạch phát.
- **Dời từng chút:** Alt+← / Alt+→ dời 1/30 giây, thêm Shift để dời 1 giây.
- **Thu phóng:** Ctrl+cuộn (hoặc các nút kính lúp) thu phóng theo chiều ngang; Alt+cuộn (hoặc hai nút có vạch ngang) cho hàng cao hơn hoặc thấp hơn. Khi đã phóng to, cuộn chuột trên làn đi sang trái/phải theo thời gian, Shift+cuộn đi lên xuống; trên cột tên lớp thì cuộn vẫn đi lên xuống. Thanh cuộn ngang nằm dưới phần làn, bắt đầu ở vạch chia cột tên. Các điều này cũng đúng ở bảng keyframe.
- **Kéo thước** để tua. Vạch phát bám vào mép thanh và phase; giữ Alt để tắt.
- **Xem keyframe của một lớp:** nhấp đúp vào thanh, bấm nút ◆ ở dòng của lớp, chọn lớp rồi nhấn Enter, hoặc bấm **Keyframe** ở đầu bảng bên phải. Bấm Esc để quay về timeline lớp.

**Keyframe của nhiều lớp ngay trên timeline lớp** (như After Effects, không cần mở từng lớp):

- **Mở dòng thuộc tính:** bấm mũi tên cạnh tên lớp để hiện các thuộc tính đang animate của lớp đó ngay bên dưới. Mở được nhiều lớp cùng lúc. Phím U mở hoặc gập các lớp đang chọn (chưa chọn lớp nào thì mọi lớp có hoạt hình). Khi hàng lớp gập lại, các hình thoi nhỏ ở đáy thanh cho biết mọi thời điểm có keyframe.
- **Chọn keyframe:** bấm một hình thoi; Shift hoặc Ctrl + bấm để chọn thêm, kể cả ở lớp khác. Kéo trên chỗ trống của làn để chọn bằng khung qua nhiều lớp. Bấm tên một dòng để chọn mọi keyframe của dòng đó.
- **Dời:** kéo một hình thoi đang chọn, mọi keyframe đang chọn ở mọi lớp dời cùng nhau. Keyframe bám vào vạch phát, phách, phase, mép thanh và keyframe khác; giữ Alt để tắt. Alt+← / Alt+→ dời 1/30 giây (thêm Shift: 1 giây). Keyframe đặt theo nhịp (ô nhịp, phách) vẫn giữ mốc nhịp sau khi dời.
- **Xoá, sao chép, dán:** Delete xoá keyframe đang chọn. Ctrl+C sao chép, Ctrl+V dán tại vạch phát: bản sao từ nhiều lớp dán về đúng các lớp đó; bản sao từ một lớp dán vào các lớp đang chọn.
- **Theo nhạc và biểu thức:** dòng gắn nhạc hiện thanh liền ghi nguồn (ví dụ "♪ beat.phase"), dòng biểu thức ghi "ƒx". Nhấp đúp thanh đó để sửa ở mục **Keyframe** bên phải.
- **♪ Gắn nhạc nhanh:** nút ♪ ở cuối mỗi dòng (và ở mỗi dòng của tầng keyframe) gắn nhanh một kiểu chạy theo nhạc cho thuộc tính đó.
- **Mở chi tiết:** nhấp đúp một hình thoi để mở tầng keyframe của lớp đó với đúng keyframe ấy đang chọn.
- Mỗi lần kéo, xoá hay dán là một bước hoàn tác. Lớp đã khoá không sửa được keyframe.

Hàng **Tất cả lớp** ở cuối cột lớp ẩn/hiện hoặc khoá/mở khoá mọi lớp cùng lúc.

### Tầng 2: keyframe

Tầng này cho thấy các thuộc tính của lớp đang chọn theo thời gian: bên trái là danh sách thuộc tính, bên phải là thước thời gian và các keyframe hình thoi. Nhóm **Biến đổi** có Vị trí, Tỉ lệ, Xoay, Độ đục. Các thuộc tính còn lại của widget được gom thành nhóm gấp được như trong After Effects (**Vạch phát**, **Bàn phím**, **Lưới**, **Nốt**, **Phát sáng**, **Màu**, **Khung**, **Thời gian**, **Hiệu ứng chữ**, **Chữ**, **Chung**, **Nhân bản và vệt**; widget nào có thuộc tính nào thì hiện nhóm đó). Nhóm đóng sẵn, tự mở khi có thuộc tính trong đó đang animate; bấm tên nhóm để gấp hoặc mở. Bấm đồng hồ ở một thuộc tính để bắt đầu animate; khi đã bật, kéo widget trên khung sẽ đặt keyframe tại vạch phát. Kéo keyframe để đổi thời điểm, chọn keyframe để chỉnh đường cong ở mục **Keyframe** bên phải. Nút **Danh sách / Đồ thị** ở góc phải thanh tiêu đề panel đổi sang **Đồ thị** để xem và chỉnh đường cong giá trị, tốc độ của dòng đang chọn. Chi tiết ở [Widget phân tích](10-phan-tich.md#hoạt-hình-thuộc-tính).

Keyframe đặt theo giây đi theo thanh khi bạn dời thanh. Keyframe đặt theo nhịp (ô nhịp, phách) gắn với nhạc nên đứng yên.

### Precomp

Precomp gom nhiều lớp thành một lớp, như precomp của After Effects. Dùng khi muốn cả một nhóm lớp xuất hiện, dời, mờ hay chuyển động cùng nhau, ví dụ cả phần mở đầu.

- **Tạo:** chọn các lớp rồi bấm Ctrl+G (hoặc nút hai khung chồng ở góc trên bên trái Timeline, hoặc nút **Gom precomp** ở bảng bên phải, cả khi chọn một lớp lẫn nhiều lớp). Các lớp vào một precomp mới, ở đúng chỗ cũ trên khung và trên timeline. Thanh của precomp trùm từ thanh sớm nhất tới thanh muộn nhất của nhóm.
- **Mở:** nhấp đúp vào thanh precomp, bấm nút › ở dòng của nó, hoặc bấm **Mở precomp** ở bảng bên phải. Khung video chỉ hiện nội dung của precomp; phần thời gian precomp không hiện bị làm mờ trên Timeline. Bấm Esc (khi không chọn gì) hoặc bấm **Timeline chính** ở thanh tiêu đề để quay ra.
- **Bên trong precomp** bạn làm mọi việc như ở timeline chính: thêm, kéo, keyframe, tách lớp, thậm chí gom tiếp thành precomp con. Precomp lồng nhau được tối đa 4 cấp.
- **Lớp precomp** có vị trí, xoay, tỉ lệ, độ đục, chuyển động, khoảng hiển thị và keyframe như mọi lớp; mọi thứ bên trong làm theo. Lớp precomp luôn đúng cỡ khung: muốn phóng to hay thu nhỏ thì dùng **Tỉ lệ** ở tầng keyframe.
- **Lớp bên trong precomp** chưa đặt khoảng hiển thị riêng thì bắt đầu cùng lúc với precomp (giây 0 của precomp) và hiện tới hết, nên hiệu ứng vào, hiệu ứng chữ chạy đúng lúc precomp hiện ra. Trên Timeline của precomp, thanh của lớp đó bắt đầu ở điểm bắt đầu của precomp.
- **Dời thanh precomp** dời cả nội dung bên trong. Cắt mép thanh precomp chỉ cắt lúc nó hiện.
- **Đổi tên:** nhấp đúp tên lớp precomp như mọi lớp.
- **Nhân bản** một lớp precomp (Ctrl+D) tạo một bản **độc lập**: ứng dụng sao chép cả precomp (và các precomp bên trong), đặt tên mới ("Precomp 1" → "Precomp 2"). Sửa bản này không đổi bản kia. Một dự án có tối đa 32 precomp; vượt thì ứng dụng báo và không nhân bản.
- **Tốc độ:** ô **Tốc độ** (%) ở bảng bên phải khi chọn lớp precomp. 200% chạy nội dung nhanh gấp đôi, 50% chậm một nửa. Chỉ keyframe và lúc hiện của các lớp bên trong bị co giãn; nốt, nhịp và hợp âm vẫn theo bài.
- **Gỡ precomp:** chọn lớp precomp rồi bấm **Gỡ precomp** ở bảng bên phải (hoặc Ctrl+Shift+G). Các lớp bên trong về lại timeline đang mở, đúng chỗ trên khung và đúng lúc hiện. Keyframe, chuyển động, tỉ lệ và hiện dần/ẩn dần của chính lớp precomp không chuyển sang được; khi lớp precomp có những thứ này, ứng dụng hỏi xác nhận trước (bấm **Vẫn gỡ** để làm, **Huỷ** hoặc Esc để thôi; vẫn hoàn tác được bằng Ctrl+Z) và không báo thêm sau đó. Không có thì gỡ ngay, không hỏi.
- Tổng số lớp khi mở hết các precomp tối đa là 512. Vượt quá thì ứng dụng báo và không làm.
- Chọn một lớp precomp ở đây thì khối **Áp cho** ở cột Phong cách video nhận nó làm đích: bấm một ô **Phong cách video** sẽ áp phong cách đó vào riêng precomp ấy, không thay cả video (bỏ chọn thì áp cho cả bài). Nếu Piano Roll nằm trong precomp, phần chỉnh màu theo track ở mục **Track** chỉnh Piano Roll của precomp đang hiện ở vạch phát. Xem [Dựng: xem, phong cách và bài](02-xem-truoc.md).

## Chọn màu và bảng màu

Mọi ô màu đều mở cùng một bộ chọn: kéo trong vùng màu và thanh sắc màu, hoặc gõ mã vào ô nhập. Ô nhập hiểu `#f80`, `#ff8800`, `#ff880080` (hai số cuối là độ đục), `rgb(255 136 0)`, `hsl(32 100% 50%)`, `hsv(32 100% 100%)`, `oklch(0.75 0.15 60)`, tên màu CSS như `tomato`, hoặc một số. Thanh **Độ đục** chỉ hiện ở ô cho phép trong suốt; màu lưu dạng `#rrggbbaa`, preset cũ không đổi hình. Công tắc HEX/RGB/HSL/HSV đổi cách hiển thị, nút sao chép lấy mã, nút ống hút lấy màu từ màn hình (chỉ có khi trình duyệt hỗ trợ, như Chrome và Edge). **Gần đây** giữ 12 màu vừa dùng. Esc đóng bộ chọn.

**Bảng màu** nằm ở đầu mục **Track**: dán danh sách mã màu, một bảng GIMP `.gpl`, JSON, các biến CSS (`--ten: #aabbcc`) hoặc liên kết Coolors (ví dụ `https://coolors.co/palette/264653-2a9d8f-e9c46a`, chỉ đọc chữ, không truy cập mạng), mở tệp Adobe Swatch Exchange `.ase` bằng **Mở tệp…** (màu CMYK được đổi sang RGB gần đúng, nên có thể lệch so với bản in), hoặc bấm **Lấy màu track hiện tại**; sửa từng màu, đặt tên rồi **Lưu bảng màu**. **Áp lần lượt cho track** gán các màu theo thứ tự track (hết màu thì quay vòng) bằng một bước hoàn tác (Ctrl+Z).

## Cách ghi tên nốt

Cũng khi không chọn widget nào, mục **Cách ghi tên nốt** đổi tên nốt và hợp âm ở mọi widget cùng lúc (chữ cái, Do Re Mi, kiểu Đức; dấu thăng hay giáng; C4 hay C3). Chi tiết ở [Widget phân tích](10-phan-tich.md#cách-ghi-tên-nốt).

## Khoảng hiển thị

Mặc định widget hiện suốt bài. Lúc widget xuất hiện là các thanh của nó trên Timeline, nên chỉnh ngay ở đó (bảng bên phải không còn mục riêng cho việc này):

- **Đổi lúc hiện:** kéo giữa thanh để dời, kéo mép đầu hoặc mép cuối để cắt. Kéo mép cuối tới hết bài thì widget hiện tới hết bài.
- **Hiện ở nhiều đoạn:** tách thanh bằng Ctrl+K tại vạch phát rồi cắt bớt từng phần, hoặc nhân bản lớp (Ctrl+D) rồi dời bản sao.
- **Hiện dần / ẩn dần:** kéo ô vuông nhỏ ở góc trên đầu thanh sang phải (hiện dần) hoặc ở góc trên cuối thanh sang trái (ẩn dần). Thanh có đường chéo cho biết độ dài lúc mờ. Thời gian mờ áp cho mọi thanh của lớp, tối đa 30 giây và không dài hơn thanh ngắn nhất.

Khoảng hiển thị chỉ ảnh hưởng video và khung phát; trên khung bạn vẫn chọn và kéo widget như bình thường.

## Phase

Phase là các đoạn của bài (verse, chorus…). Phase nằm ở làn **Phase** trên cùng của Timeline lớp. Phase kéo dài tới phase kế; phase cuối kéo dài tới hết bài.

- **Thêm:** bấm + ở đầu làn **Phase** để thêm phase tại vạch phát, hoặc nhấp đúp chỗ trống trên làn. Gõ tên rồi nhấn Enter.
- **Dời:** kéo mốc phase (bám vào vạch phát, phách và mép thanh; giữ Alt để tắt), hoặc bấm vào mốc rồi Alt+← / Alt+→ (thêm Shift để dời 1 giây).
- **Đổi tên:** nhấp đúp vào mốc.
- **Xoá:** bấm vào mốc rồi nhấn Delete.
- **Từ marker:** nếu dự án có marker, nút tải xuống ở đầu làn **Phase** tạo phase từ marker (mỗi marker một phase cùng tên). Nếu đã có phase, nút này thay hết chúng.
- **Khoá track:** ở làn **Nhạc**, mỗi track có ổ khoá. Track khoá không đổi được ẩn/hiện, solo, màu, thứ tự và độ sáng (kể cả ở bảng Track) cho tới khi mở khoá. Khoá chỉ có trong phiên làm việc, không lưu vào preset.
- Khi kéo thanh lớp, thanh bám vào phase, nên dễ cho một lớp hiện đúng đoạn chorus.

Các số liệu `{phase}`, `{next_phase}`, `{phase_remaining}`… dùng được trong mọi ô chữ (xem [Chỗ giữ](08-cho-giu.md)).

## Điểm neo (Nâng cao)

Điểm neo là điểm widget xoay quanh. Mặc định là tâm.

- Kéo vòng tròn nhỏ ở giữa widget để dời điểm neo. Dời điểm neo không làm widget dịch đi.
- Hoặc chọn một trong chín điểm ở ô **Điểm neo**, hoặc gõ **Neo X**, **Neo Y** theo phần trăm.
- Nút ↺ đưa điểm neo về tâm.

Ở chế độ Cơ bản, widget luôn xoay quanh tâm.

## Bắt dính

Khi kéo, widget tự bám vào mép khung, vào tâm khung và vào các widget khác. Đường gióng màu hiện ra khi đang bám. Mục **Bắt dính** ở cột phải có:

- **Đường gióng và khoảng cách đều:** bám theo widget khác và giữ khoảng cách đều giữa chúng.
- **Bắt theo lưới:** bám theo ô lưới 8 hoặc 16 điểm.

Muốn tạm tắt bắt dính: giữ Alt khi kéo để di chuyển, giữ Ctrl (⌘ trên Mac) khi đổi cỡ.

## Lớp

Cột lớp ở bên trái Timeline cho biết widget nào nằm trên widget nào: dòng trên cùng được vẽ trên cùng.

- **Đổi thứ tự:** kéo tay nắm sáu chấm (chỉ kéo tay nắm mới đổi thứ tự, kéo chỗ khác trên dòng thì không), hoặc chọn dòng rồi bấm Alt+Lên / Alt+Xuống. Ở mục **Sắp xếp** bên phải còn có bốn nút: đưa lên trên cùng, lên một bậc, xuống một bậc, xuống dưới cùng (phím tắt Ctrl+] và Ctrl+[, thêm Shift để đưa hẳn lên trên cùng hoặc xuống dưới cùng).
- **Widget cha:** ô **Widget cha** ở mục **Sắp xếp** gắn widget này vào một widget khác. Khi cha dời, xoay, đổi tỉ lệ hay mờ đi (bằng keyframe hoặc chuyển động), widget con làm theo đúng phần thay đổi đó; con vẫn đứng nguyên chỗ của nó khi cha đứng yên. Không chọn được widget đang là con của chính nó. Xoá cha thì con thôi có cha. Lưu ý: khi cha đang lệch khỏi chỗ ban đầu, khung chọn của con trên khung chưa đi theo cha.
- **Hoà trộn:** ô **Hoà trộn** ở mục **Sắp xếp** chọn cách lớp này trộn với các lớp bên dưới, như trong Photoshop: **Thường**, **Nhân** (tối đi), **Phủ sáng**, **Cộng sáng** (ánh sáng cộng dồn, hợp với phát sáng và hạt trên nền tối), **Chồng phủ**, **Ánh sáng dịu**… Đặt cho lớp precomp thì các lớp bên trong chưa chọn chế độ riêng sẽ theo nó. Ctrl+Z hoàn tác được.
- **Mặt nạ:** ô **Mặt nạ** ở mục **Sắp xếp** chọn một lớp khác làm khuôn: lớp đang chọn chỉ hiện trong hình của lớp khuôn, còn lớp khuôn tự ẩn khỏi khung (vẫn chỉnh và tạo hoạt hình được như thường). **Kiểu mặt nạ**: **Theo hình** (hiện chỗ khuôn có hình), **Theo độ sáng** (chỗ khuôn sáng thì hiện, chỗ tối thì ẩn) và bản **đảo ngược** của hai kiểu này. **Mềm viền** (điểm của khung) làm mờ mép khuôn để lớp hiện ra mềm thay vì cắt sắc; trình duyệt không làm mờ được (như Safari) thì mép vẽ cứng và mục này báo. Ví dụ: chữ chỉ hiện trong một hình tròn; phổ tần chỉ hiện trong một hình vẽ tay; ảnh lộ dần theo một Hình có **Cắt nét** chạy theo tiến độ bài. Chỉ chọn được lớp ở cùng chỗ (cùng cấp hoặc cùng bên trong một precomp), không chọn được lớp precomp, và lớp đang làm khuôn thì không có khuôn riêng. Mỗi khung có tối đa 8 lớp dùng mặt nạ. Xoá lớp khuôn thì lớp kia thôi có mặt nạ. Ctrl+Z hoàn tác được.
- **Ảnh Photoshop (PSD):** **Thêm** › **Ảnh Photoshop (PSD)…** chọn một tệp `.psd`, rồi chọn cách nạp. **Tách lớp**: cả tệp thành một lớp precomp mang tên tệp, mỗi lớp Photoshop thành một lớp **Ảnh** đúng chỗ (tệp được đặt vừa khung và căn giữa), nhóm thành precomp con; giữ độ đục, ẩn/hiện, **Hoà trộn**, mặt nạ (thành **Mặt nạ** kiểu **Theo độ sáng** với một lớp "· mặt nạ") và cắt theo lớp dưới (thành **Mặt nạ** kiểu **Theo hình** với một bản sao "· khuôn" của lớp nền). Lớp chữ được giữ đúng như ảnh Photoshop đã vẽ. **Một ảnh**: chỉ nạp ảnh ghép của cả tệp thành một lớp Ảnh, đúng màu nhất, có cả hiệu ứng lớp. Hiệu ứng lớp (bóng đổ, phát sáng…), lớp điều chỉnh và vài chế độ hoà trộn không dựng lại được: hộp thoại liệt kê sau khi nạp. Mỗi lớp là lớp thường nên tạo hoạt hình, **Gắn nhạc nhanh** được ngay. Tệp `.psb` chưa nhận. Ctrl+Z gỡ cả lần nạp.
- **Đổi tên:** bấm đúp vào tên lớp (hoặc chọn lớp rồi nhấn F2), gõ tên mới, nhấn Enter. Esc để bỏ. Để trống rồi Enter thì lớp quay về tên theo loại (ví dụ Hợp âm 2). Tên tối đa 60 ký tự và không được trùng với lớp khác (hoa/thường coi như nhau). Nếu trùng, tên cũ được giữ nguyên và ứng dụng báo lý do. Tên lớp chỉ để bạn dễ tìm, không hiện trong video; được lưu trong preset. Bản nhân bản không mang tên của bản gốc.
- **◆:** mở keyframe của lớp. Hình thoi tô kín khi lớp đã có keyframe. Lớp precomp có nút › để mở precomp.
- **Mắt:** ẩn hoặc hiện widget trong video (giống ô **Hiện trong video**).
- **Ổ khoá:** khoá widget để không lỡ tay đổi nó. Lớp đã khoá không kéo, xoay, đổi cỡ, nhân bản, xoá hay chỉnh thuộc tính được, và các ô tương ứng ở bảng bên phải bị mờ (gồm cả **Hiện trong video** và mục **Bắt dính** khi mọi lớp đang chọn đều đã khoá). Lớp khoá vẫn chọn được để xem số liệu hoặc mở khoá bằng ô **Khoá trên khung**.
- **Ẩn hoặc khoá nhanh:** bấm giữ một mắt (hoặc ổ khoá) rồi kéo lên/xuống qua các lớp khác; mọi lớp đi qua được đặt cùng trạng thái với lần bấm đầu. Cả lần kéo ẩn/hiện là một bước hoàn tác.

## Thiết lập

Widget chữ có mục **Thiết lập** cho những gì riêng của nó:

- **Tên bài và nghệ sĩ:** gõ tên bài, tên nghệ sĩ. Để trống thì lấy từ dự án.
- **Bộ đếm nốt:** mỗi dòng (số nốt đã phát, tổng số nốt, tiến độ, tempo) là một nhóm, ô tick ở tiêu đề nhóm bật hoặc tắt dòng đó. Nâng cao: sửa chữ của từng dòng; nhóm **Định dạng** có số chữ số thập phân và khoảng cách dòng (khoảng cách dòng chỉ hiện khi bật từ hai dòng).
- **Nốt đang phát:** mỗi nốt một dòng hoặc tất cả trên một dòng, số dòng tối đa, hiện tên track (ô tick ở tiêu đề nhóm **Tên track**). Nâng cao: sửa chữ, thời gian mờ dần sau khi nhả nốt.
- **Thời gian và ô nhịp:** bật hoặc tắt từng hàng, kiểu hiện số (nhóm số hay đồng hồ, ô nhịp.phách.tick), vạch tiến độ dưới số. Nâng cao: nhãn, số chữ số của từng nhóm (phút, giây, mili giây; ô nhịp, phách, tick), khoảng cách hàng, độ dài, độ dày và màu vạch.
- **Hợp âm:** đọc hợp âm theo nốt đang giữ hay khi dập, luôn hiện danh sách nốt, khi không nhận ra hợp âm thì hiện chữ "không hợp âm" hay hiện các nốt. Nâng cao: chữ của dòng nốt (chỉ hiện khi dòng nốt có lúc được vẽ: bật luôn hiện nốt, hoặc chọn hiện các nốt khi không nhận ra hợp âm).
- **Thanh tiến độ:** ngang hoặc dọc, độ dày, màu, hiện thời gian. Nâng cao: nền thanh, bo góc, chữ thời gian.
- **Ô chữ:** gõ nội dung nhiều dòng, xen số liệu như `{bpm}` hay `{title}`; chọn track mà số liệu đọc. Xem [Chèn số liệu vào chữ](08-cho-giu.md).
  - **Hiệu ứng chữ:** bật ô này để chữ xuất hiện (hoặc biến mất) dần theo **Ký tự**, **Từ** hay **Dòng**. **Hiệu ứng**: **Gõ chữ** (từng ký tự bật ra), **Hiện dần**, **Trồi lên**, **Bật ra**, hoặc **Tuỳ chỉnh** (tự đặt độ đục, lệch x/y, tỉ lệ, góc xoay và màu ban đầu; góc xoay áp cho cả chữ nhiều kiểu (cả dòng xoay quanh đầu dòng)). **Thứ tự**: đầu tới cuối, cuối về đầu, từ giữa ra hoặc ngẫu nhiên (lần nào phát cũng giống nhau). **Bắt đầu** tính bằng giây từ lúc widget bắt đầu hiện (đầu khoảng hiển thị, hoặc đầu bài); **Thời lượng** là thời gian mỗi phần đi hết hiệu ứng; **Lệch giữa các phần** là khoảng cách giữa hai phần liên tiếp. **Số đếm lên** cho mọi số trong chữ chạy từ 0 tới giá trị thật (vd. `{bpm}`).
    - **Xáo chữ:** mỗi phần hiện thành ký tự ngẫu nhiên rồi chốt về chữ thật (lần nào phát cũng giống nhau). **Ký tự ngẫu nhiên** là bộ ký tự dùng để xáo; **Số lần đổi mỗi giây** ở Nâng cao.
    - **Karaoke:** chữ hiện mờ (**Độ đục chưa hát**, **Màu chưa hát** nếu bật) rồi được tô dần. **Thời điểm tô**: **Chia đều thời gian hiện** (cả khoảng hiển thị của widget), **Theo lời** (phần thứ nhất tô ở âm tiết lời đầu tiên kể từ lúc bắt đầu, phần thứ hai ở âm tiết kế tiếp…) hoặc **Theo marker**. Chọn theo **Từ** khi chữ là lời bài hát. **Thời lượng** là thời gian tô mỗi phần.
    - **Không:** chữ đứng yên; dùng khi chỉ muốn đặt chữ lên đường hoặc chỉ cần **Số đếm lên**.
    - **Đường:** **Thẳng** (như thường), **Vòng tròn** (theo khung của widget, bắt đầu ở đỉnh, theo chiều kim đồng hồ), **Cung** (nửa trên của khung) hoặc **Lớp Hình** (chọn một lớp Hình trong cảnh; chữ chạy theo đường của hình đó). Căn trái/giữa/phải đặt chữ ở đầu/giữa/cuối đường; **Điểm bắt đầu trên đường** dời chữ dọc đường; **Tốc độ chạy** (Nâng cao) cho chữ chạy dọc đường theo thời gian. Dòng thứ hai trở đi nằm song song bên dưới. Dấu tiếng Việt luôn đi cùng chữ.

Ở **Nâng cao**, widget dùng track (trừ Bản nhạc) có thêm mục **Đổi track theo đoạn**: bấm **Thêm đoạn**, đặt **Từ** và **Đến** (để trống là tới hết bài), rồi bấm tên các track dùng trong đoạn đó. Ngoài các đoạn, widget dùng mục **Track** như thường. Hai đoạn chồng nhau thì đoạn bắt đầu trước được dùng. Nút × xoá một đoạn, ↺ xoá hết các đoạn. Lớp có đoạn còn hiện một dải nhỏ dưới thanh của nó ở Timeline lớp: kéo mép một đoạn để đổi mốc (hai đoạn liền nhau dời cùng nhau; giữ Alt để tắt bắt dính; phím mũi tên để nhích). Lớp đã khoá thì không kéo được, và dải này không hiện khi đang mở một precomp.

Mọi thiết lập trong mục này đều có nút ↺ khi khác giá trị gốc (kể cả ô tick, nhóm nút, màu, ô chữ và mục **Track**), và Alt+nhấp (Option+nhấp trên Mac) vào nhãn để khôi phục nhanh.

Cuối mục là nút **Đặt lại cả widget**: đưa mọi thiết lập của widget này về mặc định của loại (và bỏ hoạt hình của các thiết lập đó). Tên, vị trí và kích thước, khoảng hiển thị, widget cha, track đã chọn, hiệu ứng lớp và chuyển động giữ nguyên. Bấm một lần là xong, không hỏi lại; Ctrl+Z hoàn tác cả lần đặt lại trong một bước. Nút mờ khi widget đã ở mặc định hoặc lớp đang khoá.

Khi sửa chữ của một dòng, những chỗ trong ngoặc nhọn như `{played}` hay `{bpm}` sẽ được thay bằng số thật, dùng được ở mọi chữ. Bấm `{bpm}` hoặc `{title}` dưới ô để chèn ngay, hoặc gõ `{` để xem gợi ý tên, hoặc rê chuột lên ô chữ. Danh sách đầy đủ và cách chọn kiểu hiện số ở trang [Chèn số liệu vào chữ](08-cho-giu.md). Gõ xong bấm Enter, hoặc bấm ra ngoài ô; bấm Esc để bỏ.

## Chữ

Chọn một widget có chữ (tên bài, bộ đếm nốt, nốt đang phát, thời gian, hợp âm, thanh tiến độ, ô chữ) để thấy mục **Chữ**.

Mỗi chữ dùng một **kiểu chữ** có sẵn (Tiêu đề, Phụ đề, Số đếm, Đồng hồ…). Bạn đổi gì thì chỉ thứ đó khác kiểu, phần còn lại vẫn theo kiểu. Cạnh mỗi thứ đã đổi có nút ↺ để quay về giá trị của kiểu.

- **Dòng chữ:** widget có nhiều chữ thì chọn chữ cần sửa ở đây, ví dụ Tên bài hay Nghệ sĩ. Một số mục là một phần của dòng, ví dụ **Con số trong dòng** của bộ đếm nốt hay **Nốt bass sau dấu /** của hợp âm: đổi ở đó thì chỉ phần ấy khác, phần còn lại của dòng giữ nguyên. Chữ đang có chỉnh sửa được đánh dấu • trong danh sách. Ô chữ có từ hai dòng thì danh sách có thêm **Dòng 1**, **Dòng 2**…: chọn một dòng để đặt kiểu chữ, cỡ, màu riêng cho dòng đó; dòng chưa chọn kiểu đi theo kiểu của cả ô. Menu ⋯ › **Bỏ thay đổi** đưa dòng về như cả ô.
- **Kiểu chữ:** chọn kiểu cho chữ này (xem mục **Kiểu chữ dùng chung** bên dưới). Dấu • cạnh ô chọn nghĩa là chữ đang khác kiểu; rê chuột lên để xem đã sửa bao nhiêu thuộc tính.
- **Phông**, **Cỡ**, **Màu**, **Độ đậm** (Mảnh, Thường, Đậm), **Nghiêng**. Cuối danh sách **Phông** có **Nạp tệp phông…** để dùng phông của bạn (WOFF2, WOFF, TTF, OTF, tối đa 20 MB); phông này đi theo phiên, gói dự án và video xuất. Hãy chỉ dùng phông bạn có quyền dùng.
- **Căn lề:** trái, giữa hoặc phải trong khung widget.

Ở chế độ Nâng cao (hoặc bấm **Thêm tuỳ chọn**):

- **Dáng chữ:** viết hoa hết, viết thường hết, hoa đầu mỗi từ, chữ hoa nhỏ; giãn chữ; bề ngang và chiều cao của chữ; nâng chữ lên hoặc hạ xuống; chỉ số trên/dưới; gạch chân, gạch ngang; độ đục; **Chữ số đều bề rộng** (các con số chiếm cùng một chỗ nên không xô chữ bên cạnh khi số đổi; số đếm và đồng hồ bật sẵn).
- **Tô màu:** bật **Chuyển màu** để tô chữ bằng hai màu, chuyển thẳng theo một góc hoặc toả tròn.
- **Viền chữ:** độ dày, màu, viền nằm giữa nét hay bên ngoài, viền trên hay dưới phần tô.
- **Bóng:** màu, độ đục, khoảng cách, hướng, độ nhoè. Khoảng cách 0 cho chữ một quầng sáng đều quanh nét.
- **Nền:** hộp màu sau chữ, có đệm và bo góc, giúp chữ dễ đọc trên nền nhiều chi tiết.
- **Khi chữ quá dài:** cắt và thêm "…", thu nhỏ cho vừa (không nhỏ hơn **Cỡ nhỏ nhất**), hoặc để tràn. Bật **Xuống dòng** để chữ dài chia thành nhiều dòng, với số dòng tối đa và khoảng cách dòng.
### Kiểu chữ dùng chung

Kiểu chữ là của cả dự án: mọi widget có chữ, kể cả widget trong precomp, chọn được cùng một kiểu. Sửa kiểu một lần thì mọi chỗ dùng nó đổi theo. Kiểu chữ được lưu trong preset.

Bấm nút **⋯** cạnh ô **Kiểu chữ** (có ở cả Cơ bản và Nâng cao):

- **Lưu thành kiểu mới…** lưu cách trình bày hiện tại thành một kiểu có tên, dùng lại được cho chữ khác.
- **Cập nhật kiểu "…"** đưa các chỉnh sửa của chữ này vào kiểu nó đang dùng. Dòng này cho biết có bao nhiêu chỗ chữ trong dự án dùng kiểu đó, vì tất cả sẽ đổi theo. Chưa sửa gì so với kiểu thì không bấm được.
- **Bỏ thay đổi** đưa chữ về đúng kiểu.
- **Đổi tên…** đặt tên khác cho kiểu.
- **Xoá kiểu** xoá kiểu bạn đã tạo. Những chỗ đang dùng nó về kiểu gốc của từng chỗ. Kiểu đang được dùng thì phải xác nhận trước. Không xoá được kiểu có sẵn (Tiêu đề, Phụ đề…).
- **Lưu vào Thư viện của tôi** giữ cách trình bày hiện tại trong trình duyệt này để dùng cho dự án khác (tối đa 64 kiểu; lưu trùng tên thì thay kiểu cũ).
- **Xoá khỏi thư viện…** chọn một kiểu trong thư viện để bỏ đi. Dự án đã dùng kiểu đó vẫn giữ bản của mình.

Kiểu trong **Thư viện của tôi** hiện thành một nhóm riêng cuối ô **Kiểu chữ**. Chọn một kiểu ở đó thì kiểu được chép vào dự án rồi áp cho chữ, nên preset gửi cho người khác vẫn đủ kiểu. Mọi thao tác trên kiểu (trừ thư viện) hoàn tác được bằng Ctrl+Z.

## Hình thức nốt

Chọn widget Piano roll (hoặc bấm **Chỉnh hình thức nốt** khi chưa chọn gì) để đổi cách vẽ nốt:

- **Bộ dựng sẵn:** Neon, Thanh bo tròn, Phẳng, Chỉ viền. Chọn một bộ rồi chỉnh tiếp nếu muốn. Cuối mục có **Chia sẻ thành preset…** để tải riêng kiểu nốt đang dùng thành gói `.dawviz-preset.zip`.
- **Màu:** theo màu track, một màu tuỳ chọn, theo cao độ, hoặc theo cường độ đánh. Khi chọn **Theo cao độ** hoặc **Theo cường độ**, tick **Dải màu riêng** để tự chọn hai màu đầu và cuối: **Màu nốt thấp nhất** và **Màu nốt cao nhất** (theo dải cao độ đang hiện), hoặc **Màu nốt nhẹ nhất** và **Màu nốt mạnh nhất**; nốt ở giữa lấy màu pha giữa hai màu đó. Bỏ tick thì về cách tô sẵn có (theo cao độ: mỗi tên nốt C, C#, D… một màu; theo cường độ: màu track sáng hơn khi đánh mạnh).
- **Độ đục**, **Độ dày nốt**, **Bo góc**, **Độ dày viền** (Nâng cao), **Độ đục khi chờ** (Nâng cao: độ đục của nốt chưa tới hoặc đã qua), **Nảy nốt (pt)** và **Thời gian nảy (ms)** (Nâng cao, 0.15.0: khi nốt bắt đầu, thanh nốt tụt xuống rồi hồi về chỗ cũ; 0 là tắt; ô thời gian chỉ hiện khi Nảy nốt lớn hơn 0).
- **Dải cao độ:** **Vừa nội dung** lấy theo nốt thấp nhất và cao nhất của các track (nên một track ít nốt sẽ được phóng to); **Tuỳ chọn** (mặc định, A0–C8, đủ 88 phím) có hai ô **Nốt thấp nhất** và **Nốt cao nhất** hiện tên nốt. Kéo lên hoặc xuống trên ô để đổi từng nửa cung (giữ Shift để đổi nhanh, Alt để chậm), hoặc bấm vào ô rồi gõ tên nốt như `C2`, `C#3`, `Db4` hay số MIDI từ 0 đến 127. Nút **88 phím**, **76 phím** (E1–G7), **61 phím** (C2–C7) và **Toàn dải (0–127)** chọn nhanh các dải thường dùng (toàn dải là từ C-1 tới G9). Nốt nằm ngoài khoảng bị cắt. Tệp preset lưu dải này bằng số MIDI (`pitchMin`, `pitchMax`).
- **Nút ↺ của Piano Roll thêm từ menu Thêm:** Piano Roll mới thêm cũng có ↺ ở **Dải cao độ**, **Cách nốt chạy**, **Độ dài trang** và **Vị trí vạch phát**; nút đưa về giá trị mặc định của loại widget.
- **Bàn phím piano và vạch phát (bật/tắt):** ô tick nằm ở tiêu đề nhóm **Bàn phím** và nhóm **Vạch phát** trong mục **Thiết lập**, không lặp lại ở **Hình thức**; tắt thì các ô của nhóm ẩn. Bàn phím vẽ ở mép trái, phím sáng lên khi nốt chạm tới. Khi bật bàn phím ở chế độ Cuộn, vạch phát nằm đúng mép bàn phím nên ô **Vị trí vạch phát** ẩn; tắt bàn phím để chỉnh lại vạch.
- **Cách nốt chạy:** **Cuộn** (mặc định) nốt trôi qua vạch phát đứng yên; **Trang** nốt đứng yên theo từng trang, vạch phát chạy từ trái sang phải, hết trang thì về đầu và hiện trang nốt mới (nốt kéo dài qua ranh giới trang bị cắt ở mép trang; nốt đã phát đậm, nốt sắp tới nhạt theo **Độ đục khi chờ**). Ô **Thời gian hiển thị** là tỉ lệ thời gian ở chế độ Cuộn (ở chế độ Cuộn, ngay dưới có ô **Tốc độ (pt/giây)** và dòng "Tốc độ ≈ N px/giây": tốc độ cuộn = bề rộng widget chia số giây hiển thị, nên widget rộng hơn cùng số giây thì cuộn nhanh hơn; gõ vào ô Tốc độ là đổi **Thời gian hiển thị** tương ứng, hoàn tác như ô kia) và độ dài một trang ở chế độ Trang. Ở chế độ Trang ô **Vị trí vạch phát** không còn tác dụng nên bị ẩn.
- **Độ dài trang (chế độ Trang):** **Giây** hoặc **Ô nhịp**. Chọn **Ô nhịp** thì mỗi trang gồm đúng số ô nhịp bạn đặt (**Số ô nhịp mỗi trang**), trang bắt đầu đúng đầu ô nhịp và đổi trang đúng lúc sang ô mới, kể cả khi bài đổi tempo hoặc nhịp (trang dài ngắn khác nhau).
- **Hiện nốt trước (chế độ Trang):** 0 là hiện cả trang. Đặt một số giây (ví dụ 2) thì nốt chỉ hiện khi còn cách vạch phát chừng ấy thời gian; nốt đã phát ở lại tới hết trang. Giống kiểu trang nhạc "hiện dần" trong nhiều video.
- **Đậm dần khi tới gần (chế độ Trang, 0.15.0):** ô tick chỉ hiện khi **Hiện nốt trước** lớn hơn 0. Bật thì nốt sắp tới chuyển dần từ màu "sắp tới" sang màu "đang phát" khi vạch phát tới gần, thay vì hiện ra ngay một màu.
- **Góc chảy nốt (°):** 0 là nốt chạy từ phải sang trái (mặc định), 90 là nốt rơi từ trên xuống, 180 và 270 theo các hướng còn lại; nhập góc bất kỳ từ 0 đến 360. Nốt, vạch phát, bàn phím và lưới xoay theo trong khung widget (khác với **Xoay** của cả widget). **Lật chiều cao độ** đảo phía nốt cao (90° kèm lật: nốt trầm ở bên trái). **Giữ chữ luôn đứng thẳng** giữ tên nốt và số ô nhịp không bị xoay theo. Ở góc không phải bội của 90°, bàn phím và mũi tên vạch phát có thể nằm ngoài khung.
- **Vạch phát:** **Kiểu vạch phát** gồm **Vạch liền**, **Nét đứt**, **Chấm**, **Vạch đôi**, **Dải**, **Dải mờ** (mờ dần hai bên); **Độ dày vạch phát**, **Màu vạch phát**, **Độ dài vạch phát** (tỉ lệ chiều cao, căn giữa), **Phát sáng vạch phát**, **Đầu mũi tên**, **Bo tròn đầu vạch** và **Vẽ dưới nốt** (vạch nằm sau nốt thay vì đè lên). **Khi nốt chạm vạch**: **Nháy sáng** (vạch ngả về màu nốt vừa chạm) hoặc **Phình to** (vạch dày lên), mạnh theo velocity và tắt dần trong **Thời gian tắt dần (ms)**.
- **Bàn phím:** ngoài bật/tắt còn có **Hình dạng phím** (**Phẳng**, **Bo góc**), **Phím nhấn theo màu nốt** (tắt thì dùng **Màu phím nhấn**), **Tô thang âm** (**Giọng nhận diện**, **Trưởng** hoặc **Thứ** của nốt chủ; nốt chủ lấy từ nốt chủ của dự án nếu đã đặt) với **Màu thang âm** và **Độ đậm tô thang âm**, **Độ dài phím đen**, **Độ lún phím (theo cường độ)** (phím nhấn ngắn lại và tối đi khi velocity cao), và **Tên nốt trên phím** (**Phím C**, **Phím trắng**, **Mọi phím**, **Phím nhấn**; thêm **Hiện số quãng tám**, **Phông tên nốt** (Nâng cao; **Mặc định** hoặc một phông đã có, kể cả phông bạn đã nạp), **Màu tên nốt**). Cách ghi tên theo thiết lập tên nốt chung.
- **Lưới ô nhịp:** **Vạch ô nhịp**, **Vạch phách**, **Số ô nhịp**, **Màu lưới**, **Độ đục lưới**. Lưới theo nhịp và tempo của bài nên đúng cả khi bài đổi tempo hoặc nhịp.
- **Ẩn vạch phát** (bỏ tick ở nhóm **Vạch phát**): nốt vẫn phát ở đúng chỗ đó, chỉ không vẽ vạch. Khi vạch đang ẩn, ô **Vị trí vạch phát** cũng ẩn theo; bật lại vạch để chỉnh vị trí.

### Phát sáng

- **Phát sáng** và **Cỡ quầng sáng:** độ sáng và độ lan của quầng quanh nốt.
- **Chỉ sáng khi đang phát:** nốt chỉ có quầng lúc đang vang.
- **Kiểu phát sáng:** **Đều nhau** (mọi nốt sáng như nhau) hoặc **Động khi chạm** (mỗi nốt sáng khác nhau tuỳ theo mục **Theo**):
  - **Velocity:** nốt đánh mạnh sáng hơn.
  - **Cao độ:** nốt cao sáng hơn.
  - **Pan:** theo vị trí trái phải của track. **Trái → phải**: trái hẳn là yếu nhất, phải hẳn là mạnh nhất. **Lệch khỏi giữa**: ở giữa yếu nhất, càng lệch sang hai bên càng mạnh.
  - **Tắt dần:** sáng nhất lúc chạm rồi tắt dần tới hết nốt.
  - **Automation:** theo một automation trong dự án (chọn ở ô **Lane**). Track không có automation đó thì sáng đều.
- Nâng cao: **Sáng yếu nhất**, **Sáng mạnh nhất**, **Đảo chiều**, **Tắt dần sau nốt** (số giây quầng còn lại sau khi nốt hết).

Rê chuột lên ô **Theo** để xem lại cách tính của lựa chọn đang dùng.
