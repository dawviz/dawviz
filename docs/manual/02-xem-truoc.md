# Dựng: xem, phong cách và bài

[Mục lục](README.md) · [English](en/02-preview.md)

Thẻ **Dựng** là nơi làm việc chính: xem video sẽ ra sao, chọn phong cách video, nạp âm thanh, chọn track nào hiện (trang này), rồi sắp xếp lớp, Timeline và keyframe ([trang kế](03-chinh-sua.md)). Hai thẻ **Xem trước** và **Chỉnh sửa** của các bản trước đã gộp thành thẻ này.

Bố cục: cột **Phong cách video** bên trái, khung video ở giữa, bảng **Thuộc tính** bên phải, **Timeline** ở dưới khung. **Cơ bản** vẫn mở với Timeline đóng: dưới khung là thanh phát lớn, **Hàng cảnh** và lưới track; bấm **Ctrl+J** để mở Timeline. **Nâng cao** mở sẵn Timeline. Mỗi chế độ nhớ bố cục panel riêng. Kéo, chọn và sửa widget ngay trên khung dùng được ở cả hai chế độ (Ctrl+Z hoàn tác). Ở Cơ bản, khung sạch: chỉ widget đang rê chuột hoặc đang chọn có viền; Nâng cao vẽ viền mờ cho mọi widget. Chưa chọn widget nào thì bảng Thuộc tính mở đầu bằng mục **Bài** và **Track**, rồi tới các mục của khung (kích thước, camera, nền…). Chưa mở dự án thì chỉ có ô thả tệp lớn ở giữa, các cột và Timeline hiện khi đã mở dự án.

## Đổi cỡ và thu gọn panel

Kéo đường ranh giữa cột **Phong cách video**, khung video, bảng **Thuộc tính** và **Timeline** để đổi cỡ (nhấp đúp về cỡ mặc định). Nút panel ở đầu mỗi cột thu gọn cột đó thành một dải mỏng có tên chạy dọc; bấm dải để mở lại. Phím tắt: Ctrl+B (Phong cách video), Ctrl+Alt+B (Thuộc tính), Ctrl+J (Timeline). Bấm tiêu đề một mục để gấp mục đó. Cỡ và trạng thái được nhớ riêng cho Cơ bản và Nâng cao.

## Phát bài

Khi Timeline đóng, thanh phát lớn nằm ngay dưới khung. Đường sóng mảnh trên thanh tua chỉ hiện khi đã nạp âm thanh và dập dềnh theo độ to của âm thanh.

| Nút | Việc |
|---|---|
| ⏮ | Về đầu bài (phím Home) |
| « / » | Lùi hoặc tới một ô nhịp (dự án không có ô nhịp thì 5 giây) |
| ▶ | Phát hoặc tạm dừng (phím Space) |
| ⟳ | Bật hoặc tắt phát lặp; khi bật, nút đổi màu ngược và có chấm nhỏ ở góc |
| Thanh tua | Kéo hoặc bấm để nhảy tới chỗ khác |

Cạnh các nút là vị trí nhạc (ô nhịp, phách, phần tư phách, ví dụ `036.2.1`), rồi vị trí hiện tại và độ dài bài. Nhấp vào vị trí hiện tại để gõ một thời điểm (`1:30`, `90.5`, `1:02:03`, hay `+=10` để tới 10 giây sau vị trí hiện tại) rồi nhấn Enter: vạch phát nhảy tới đó (cả ở thanh phát gọn và Timeline). Esc để thôi; gõ sai hoặc quá độ dài bài thì ô viền đỏ và vạch phát đứng yên.

Vị trí nhạc cũng gõ được: `12` là đầu ô nhịp 12, `12.3` là phách 3 của ô 12, `12.3.3` là phần tư phách thứ 3 của phách đó (như số thứ ba đang hiện). `+=2` tiến 2 ô nhịp, `-=1.2` lùi 1 ô nhịp 2 phách, `+=0.1` tiến 1 phách. Ô nhịp và phách tính theo tempo và nhịp của dự án, kể cả khi bài đổi nhịp giữa chừng; gõ quá cuối bài thì vạch phát dừng ở cuối bài. Phách không có trong ô nhịp (ví dụ phách 4 của ô 3/4) thì ô viền đỏ.

Đang phát mà nhấp vào một trong hai ô, số trong ô vẫn chạy cho tới khi bạn gõ phím. Nhấp ra ngoài khi chưa gõ gì thì bài vẫn phát tiếp, không nhảy về đâu cả. Đã gõ thì Enter hoặc nhấp ra ngoài để tua.

Thanh tua vẽ nốt của cả bài thành các vạch mảnh: chỗ vạch dày là chỗ nhiều nốt. Phần đã phát đổi sang màu nhấn. Nếu dự án có marker (đoạn bài), tên đoạn hiện dưới thanh tua. Khi khung hẹp (ví dụ khung dọc 9:16), vị trí hiện tại và độ dài bài xuống hàng dưới các nút. Khi Timeline mở, thanh phát gọn thành một hàng trải hết bề rộng vùng sân khấu (cùng các nút, vị trí nhạc chữ to hơn thời gian, thanh tua có đường sóng mảnh khi đã nạp âm thanh, không có tên đoạn) để khung video và Timeline có thêm chỗ.

## Phong cách video

Cột bên trái liệt kê các phong cách video có sẵn, mỗi phong cách có ảnh nhỏ vẽ từ chính bài của bạn (mọi ảnh nhỏ cùng khung ngang, dù phong cách là dọc, vuông hay ngang). Bấm để đổi. Phong cách quyết định màu nền, kiểu nốt, chữ và vị trí các khối trên khung. Khi có nhiều phong cách, danh sách cuộn riêng bên trong cột; các nút bên dưới luôn hiện. Dưới danh sách có **Xem thêm trong Thư viện →** để mở thẻ [Thư viện](12-thu-vien.md) tìm phong cách do cộng đồng đóng góp. Nút **Thêm preset từ tệp** dưới danh sách mở tệp preset `.json` hoặc gói `.dawviz-preset.zip`; gói một preset hiện hộp **Mở gói preset** (tóm tắt và ảnh xem trước) để bạn bấm **Áp dụng** hoặc **Huỷ** trước khi có gì thay đổi. Chi tiết ở [Cài đặt](04-cai-dat.md).

Khi bạn đã chỉnh gì đó, tên phong cách có thêm chữ "đã chỉnh". Mỗi phong cách giữ bản chỉnh dở của riêng nó: đổi sang phong cách khác rồi quay lại vẫn còn nguyên. Muốn về bản gốc thì rê chuột vào ô và bấm **×**; vẫn hoàn tác được bằng Ctrl+Z. Bản chỉnh dở của mọi ô được nhớ theo trình duyệt (tải lại trang vẫn còn). Nút nhân bản trên ô tạo preset mới từ bản đang thấy. Nút **Thêm preset từ tệp** dưới danh sách thêm preset từ tệp `.json` (xem [Cài đặt](04-cai-dat.md)). **Dán preset** mở một ô để dán thẳng nội dung JSON của preset (ví dụ chatbot AI viết cho bạn, xem [Dùng với AI agent](11-ai-agent.md)), rồi bấm **Thêm preset**; cảnh báo và lỗi hiện như khi mở tệp.

**Khi video có precomp** (tạo ở Timeline, xem [Precomp](03-chinh-sua.md#precomp)): đầu cột có khối **Áp cho**, cho biết ô phong cách và preset sẽ áp vào đâu. Mặc định là **Cả bài (n cảnh)**. Muốn áp riêng cho một cảnh, chọn lớp precomp của cảnh đó trên Timeline (đúng một lớp, ở độ sâu nào cũng được): khối **Áp cho** hiện tên cảnh và khoảng thời gian của nó (ví dụ `0:32–0:48`), và bấm ô nào thì chỉ cảnh đó đổi, phần còn lại giữ nguyên. Nếu cảnh dùng chung nội dung với một cảnh khác (nhân bản liên kết), nó được tách thành bản riêng trước khi áp. Rê chuột hoặc đưa tiêu điểm vào một ô để xem thử trên khung video (nhãn **Xem thử · tên · chưa áp** và viền nét đứt), rời đi thì khung trở lại như cũ. Bấm **Áp cho cả bài** để bỏ chọn cảnh. Khi áp cho cả bài mà video có từ 2 cảnh, app hỏi một lần trước khi thay preset của các cảnh. Sau khi áp cho một cảnh, **Quay về preset trước (tên)** đưa cảnh về như trước lần áp đó (chỉ nhớ trong phiên làm việc). Mọi thao tác đều hoàn tác được bằng Ctrl+Z, kể cả việc tách bản riêng và áp (một bước). Preset mở từ tệp `.json` hoặc dán bằng **Dán preset** cũng theo đúng quy tắc này (vẫn được thêm vào danh sách; huỷ hộp hỏi thì không có gì đổi trong video). Gói `.dawviz-preset.zip` thì hộp xem trước đã ghi dòng **Áp cho** và là bước xác nhận, nên không hỏi thêm.

**Kéo thả vào một cảnh:** kéo một ô phong cách (hoặc preset của tôi) rồi thả lên thanh của một cảnh trong **Hàng cảnh** (dải ngay dưới thanh phát lớn; chỉ có khi Timeline đóng, vì Timeline đã có hàng Cảnh) để áp phong cách đó cho đúng cảnh ấy; cảnh được chọn luôn, nên khối **Áp cho** hiện tên nó. Một bước hoàn tác. **Kéo vào chỗ trống để tạo cảnh mới:** thả ô phong cách vào chỗ trống của Timeline (không trúng thanh precomp nào), vào chỗ trống của Hàng cảnh hoặc lên thanh tua; một vạch nét đứt cho biết thời điểm thả. Hộp thoại **Đặt vào đoạn bài** hỏi cảnh mới nằm ở đoạn nào:

- Chưa có phase: gõ tên phase và khoảng **Từ / Đến**. Ô nhận ô nhịp (`17`, `17.1.1`) hoặc thời gian có dấu hai chấm (`1:30`); bên cạnh hiện thời gian đã hiểu. Mặc định bắt đầu ở đầu ô nhịp chỗ bạn thả, dài 8 ô nhịp.
- Đã có phase: chọn một phase trong danh sách (phase chứa chỗ thả được chọn sẵn; phím ↑ / ↓ để đổi), hoặc chọn **Phase mới…** rồi nhập như trên. Phase ghi "có cảnh" là phase đã có đúng một cảnh phủ khớp: chọn nó thì phong cách được áp vào cảnh đó, không thêm cảnh mới.

Bấm **Đặt cảnh**: phase mới (nếu có) được thêm vào hàng Phase, một cảnh tên theo phase phủ đúng đoạn đó được thêm ngay trên các cảnh đang có và được chọn luôn. Nếu Đến chưa tới cuối bài, một mốc phase được thêm ở đó để phase dừng đúng chỗ (mang tên phase vốn chứa mốc ấy). Cả việc là một bước hoàn tác. Khi đang mở một precomp trong Timeline thì chỗ trống không nhận thả.

**Hàng cảnh** chỉ hiện khi có từ hai cảnh không chồng nhau: mỗi cảnh là một thanh đúng chỗ của nó trên cả bài. Bấm thanh để chọn cảnh (bấm lại để bỏ chọn), bấm đúp hoặc nút › để mở cảnh (Timeline tự mở), phím ← / → chuyển giữa các cảnh. Chọn một cảnh khi vạch phát đang ngoài cảnh thì vạch phát tua tới đầu cảnh; rê chuột vào một ô phong cách khi cảnh đích nằm ngoài vạch phát thì khung xem thử vẽ ở giữa cảnh (ghi "tại 0:30"), vạch phát không dời.

Phía trên khung có dòng ghi kích thước và tỉ lệ khung (ví dụ `1,920 × 1,080 · 16:9`) và tên phong cách đang dùng.

## Tỉ lệ khung

Bộ chọn **9:16 · 1:1 · 16:9** ở đầu khung đổi tỉ lệ video: 9:16 cho TikTok, Shorts, Reels; 1:1 là khung vuông; 16:9 là khung ngang. Các khối trên khung co giãn theo tỉ lệ mới, rồi bạn chỉnh lại vị trí trên khung nếu cần. Mỗi phong cách video nhớ tỉ lệ riêng của nó. Bấm **Hoàn tác** để về tỉ lệ cũ.

## Bài

Mục **Bài** ở cột phải cho biết tên tệp, định dạng, độ dài, tempo, số track và số nốt.

### Tempo

Ở Nâng cao, mục **Bài** gập chi tiết lại: chỉ còn một dòng tóm tắt (tên tệp âm thanh, kèm độ lệch khi khác 0; chưa nạp âm thanh thì ghi "Chưa có âm thanh"). Bấm dòng đó để mở số liệu của bài, **Nạp âm thanh** và **Offset**; tìm thiết lập cũng tự mở nó. Bảng tempo nằm trong mục gập **Chỉnh tempo** bên trong; mục này tự mở khi tệp thiếu tempo hoặc bạn đã đặt tempo riêng. Ở Cơ bản, mục **Bài** vẫn hiện đủ như trước.

Nếu tệp không có tempo (một số tệp MIDI) thì ứng dụng tạm dùng 120 BPM và nói rõ ở mục **Bài**; gõ tempo thật vào ô **BPM** rồi bấm **Áp dụng tempo**. Bài được đọc lại với tempo mới, các thiết lập khác của bạn giữ nguyên. **Dùng tempo của tệp** bỏ tempo bạn đặt.

Chế độ Nâng cao có bảng điểm tempo cho bài đổi tempo hoặc nhịp giữa chừng: mỗi dòng là một vị trí, BPM và dấu nhịp (ví dụ `3/4`, `6/8`). Vị trí gõ theo **Thời gian** (`1:30.5`), **Reaper** (`5.3.50`) hoặc **Bar.beat.sixteenth** (`5.3.2`). Tempo bạn đặt thay hoàn toàn tempo trong tệp.

### Nạp âm thanh

Bấm **Nạp âm thanh** để chọn bản mix của bài (WAV, MP3, OGG, FLAC hoặc M4A). Âm thanh phát cùng video khi bạn bấm phát. Không bắt buộc: không có âm thanh thì video vẫn chạy bình thường.

- **Đổi âm thanh** để chọn tệp khác, **Gỡ** để bỏ.
- Nếu tệp âm thanh dài hoặc ngắn hơn bài khá nhiều, ứng dụng sẽ báo. Lệch đều theo một tỉ lệ thường là do tempo đọc sai; lệch nhiều thì có thể bạn chọn nhầm tệp.
- **Offset** (chế độ Nâng cao): dùng khi âm thanh và nốt không khớp nhau. Gõ số mili giây hoặc bấm −/+. Mỗi lần bấm là 1 ms, giữ Shift là 10 ms, giữ Alt là 100 ms. Dòng chữ bên dưới cho biết âm thanh đang sớm hay trễ bao nhiêu. Nút ↺ cạnh Offset đưa về 0.

## Track

Mục **Track** liệt kê các track có nốt. Có hai cách trình bày, chọn bằng nút **Danh sách** / **Lưới**:

- **Danh sách:** mỗi track một dòng gọn ở cột phải.
- **Lưới:** mỗi track một thẻ, xếp dưới khung xem trước. Chọn số cột hoặc để Tự động. Nếu màn hình không đủ rộng, ứng dụng hiện ít cột hơn và báo cho bạn.
- Nút ↺ cạnh kiểu trình bày hoặc số cột đưa về mặc định (Danh sách, số cột tự động).

Trên mỗi track:

- **Ô màu:** đổi màu track trong video. Bấm ô để mở bảng chọn màu: gõ mã màu, chỉnh độ trong suốt, hút màu trên màn hình hoặc chọn màu vừa dùng (xem [lớp, timeline và keyframe](03-chinh-sua.md)). Chọn **Dùng màu của dự án** để quay về màu gốc.
- **Mắt:** ẩn hoặc hiện track trong video.
- **S (solo):** chỉ hiện các track đang solo.
- Hàng trên cùng (**Tất cả track**) điều khiển mọi track: mắt để ẩn/hiện tất cả, S để bỏ mọi solo.
- Dưới tên mỗi track là một dải vạch mảnh: các nốt của track đó trong cả bài, phần đã phát đổi sang màu nhấn. Nhìn vào đó để biết track nào chơi ở đâu. Khi mở chi tiết một track, dải của các track khác mờ đi.
- **Ẩn hoặc solo nhanh:** bấm giữ vào một mắt (hoặc S) rồi kéo lên hoặc xuống qua các track khác; mọi track đi qua được đặt cùng trạng thái với lần bấm đầu. Cả lần kéo là một bước hoàn tác.
- **Đổi thứ tự** (cả Cơ bản lẫn Nâng cao): kéo tay nắm sáu chấm, hoặc chọn dòng rồi bấm Alt+Lên / Alt+Xuống. Track ở trên được vẽ đè lên track ở dưới khi nốt trùng nhau.

Ẩn, solo và thứ tự track chỉ đổi video, không đổi tệp dự án của bạn.

### Chi tiết track

Bấm tên track (hoặc **Chi tiết**) để xem tầm cao độ, mức fader, pan, các automation có trong dự án và track có đang tắt tiếng trong DAW không.

**Độ sáng nền** (Nâng cao): mặc định mọi nốt sáng như nhau. Bạn có thể cho nốt sáng tối theo âm lượng của track:

- **Âm lượng:** theo automation âm lượng trong dự án, đổi dần theo bài.
- **Mức fader:** theo vị trí fader, không đổi suốt bài.
- **Pan**, **Mute:** đang thử nghiệm.
- **Sàn** và **Trần** (dB): âm lượng từ mức Sàn trở xuống là tối nhất, từ mức Trần trở lên là sáng nhất.
- **Độ sáng thấp nhất / cao nhất:** giới hạn độ sáng của nốt.
- **Đảo chiều:** to thì tối, nhỏ thì sáng.
- Ô **Hiện tại** cho biết độ sáng của track ở vị trí đang phát.

## Khung vẽ quá lâu

Nếu một khung mất hơn 2 giây để vẽ (cảnh quá nặng), phát tự dừng và một dòng báo hiện ở cuối khung video. Ẩn bớt lớp hoặc giảm hạt và phát sáng rồi bấm phát lại; dòng báo tắt khi khung vẽ nhanh trở lại.

Nếu một biểu thức hoạt hình bị lỗi (ví dụ chia cho 0), ứng dụng tắt riêng biểu thức đó trong phiên này và hiện dải "Đã tắt … biểu thức bị lỗi" ở mép trên khung; phát vẫn tiếp tục. Bấm **Bật lại** để thử lại. Xem thêm mục Biểu thức ở trang [Widget phân tích](10-phan-tich.md).
