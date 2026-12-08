# Widget phân tích

Ngoài Piano Roll và các widget chữ, thẻ Dựng có mười hai widget cho biết điều gì đang xảy ra trong bài. Thêm bằng nút **Thêm** ở góc trên bên trái Timeline; chỉnh ở mục **Thiết lập** của widget.

| Widget | Cho thấy |
|---|---|
| **Tempo và nhịp** | BPM và dấu nhịp hiện tại, đường cong tempo cả bài, nền nháy khi tempo hoặc nhịp đổi. |
| **Ô nhịp và phách** | Vị trí dạng `002.2.50` (ô nhịp.phách.phần trăm) hoặc `002.2.3` (móc kép), kèm chấm theo phách. |
| **Giọng** | Giọng đang chạy (ví dụ "C major") và độ tin cậy, đoán từ các nốt trong vài giây gần nhất. |
| **Cường độ (velocity)** | Cột mức theo từng track (bật lên lúc nốt vang rồi tắt dần), hoặc biểu đồ phân bố velocity. |
| **Vòng cao độ** | 12 ô cho 12 nốt, ô của nốt đang vang sáng lên; hợp âm hiện ở giữa. Có thể xếp theo nửa cung hoặc vòng quãng năm. Xem [Vòng cao độ: tuỳ chọn thêm](#vòng-cao-độ-tuỳ-chọn-thêm). |
| **Pad trống** | Lưới pad cho track trống: pad sáng khi nốt chạm, ghi tên trống GM (Kick, Snare, HH Closed…). |
| **Tên đoạn** | Tên đoạn hiện tại (Intro, Verse…) và đoạn kế tiếp. |
| **Lời bài hát** | Dòng lời đang hát, âm tiết đã hát đậm hơn; dòng kế tiếp hiện nhỏ bên dưới. |
| **Automation** | Đường automation của một lane (âm lượng, pan, hoặc MIDI CC và pitch bend) theo thời gian, kèm giá trị hiện tại. |
| **Khung ô** | Khung có số thứ tự, tiêu đề và hàng số liệu nhỏ ở đáy, để ghép các widget khác thành một bảng. |
| **Bậc hợp âm** | Dải khối hợp âm theo bậc (I, V, vi…), khối đang chơi tô đậm. |
| **Lưới nốt** | Lưới theo thời gian: mỗi hàng là một track hoặc một cao độ, ô sáng khi có nốt, đậm theo mật độ hoặc cường độ; xem cả bài hoặc quanh vạch phát. Xem [Lưới nốt](#lưới-nốt). |
| **Sóng từng track** | Mỗi track một hàng đường sóng dựng từ nốt của nó (không cần âm thanh), có nhãn 3 chữ in hoa bên phải; hàng đang có nốt vang tô nổi. Xem [Sóng từng track](#sóng-từng-track) (0.15.0). |

## Khung ô, Bậc hợp âm

Hai widget này cùng Lưới nốt dùng để dựng bảng phân tích. Mẫu có sẵn: preset `analysis-dashboard-16x9`.

**Khung ô.** Chỉnh ở **Thiết lập**: **Số thứ tự**, **Tiêu đề**, **Màu số thứ tự**; bật ô tick ở tiêu đề nhóm **Khung** rồi chỉnh **Màu khung**, **Độ dày khung**, **Màu nền**, **Độ đục nền**. Hàng ở đáy có tới sáu cột (**Cột 1** đến **Cột 6**), mỗi cột có **Nhãn** và **Giá trị**; **Giá trị** dùng được [chỗ giữ](08-cho-giu.md), ví dụ `{bpm}`. Cột để trống cả hai ô thì không hiện. Nhóm **Nét tay** làm khung và nền lượn nhẹ như vẽ tay (xem [Nét tay](03-chinh-sua.md#nét-tay)).

**Bậc hợp âm.** Giọng lấy từ nốt chủ bạn đặt ở thẻ Dựng; chưa đặt thì widget tự nhận giọng trong **Cửa sổ nhìn lại (giây)**. Chỉnh:

- **Số ô nhịp hiện** và **Vị trí vạch phát**.
- **Mỗi khối một hợp âm theo**: **Ô nhịp**, **Nửa ô nhịp**, **Phách** hoặc **Mỗi lần đổi**. Chọn theo ô nhịp thì khối gọn, nhạc nhiều nốt không bị vụn.
- **Cách viết bậc**: `VIm7` hoặc `vi7`.
- **Chữ trong khối**: **Đầu**, **Giữa** hoặc **Cuối** khối. Bật **Giữ chữ trong khung** thì khi khối trôi ra mép trái, chữ dừng ở mép trái và đi theo khối tới hết khối, như tên clip trong DAW. Chọn **Cuối** thì ô này ẩn, vì chữ đã luôn bám mép phải của khối.
- **Tên hợp âm nhỏ dưới bậc**: mỗi khối ở hàng chính có hai tầng, bậc to ở trên, tên hợp âm nhỏ ngay dưới (khi đã biết giọng và khối đủ cao).
- **Hàng thứ hai** và **Dải chức năng** là hai nhóm có ô tick ở tiêu đề; cùng với **Số ô nhịp**, chúng bật hoặc tắt từng phần. Dải chức năng tô màu theo **Màu chủ (T)**, **Màu hạ át (SD)**, **Màu át (D)**.
- **Màu hợp âm đang chơi**, **Màu chữ hợp âm đang chơi**, **Màu khối**, **Màu hàng thứ hai**, **Độ đục hợp âm đã qua**, **Khoảng cách giữa các khối**.

## Lưới nốt

Lưới nốt vẽ một lưới: mỗi hàng là một track hoặc một cao độ, mỗi cột là một khoảng thời gian, ô sáng khi có nốt. Widget này thay cho ba widget cũ **Mật độ nốt**, **Tổng quan bản phối** và **Lưới chấm**: preset cũ có ba widget đó vẫn mở được, tự đổi thành Lưới nốt và vẽ như trước.

Ba lựa chọn chính ở **Thiết lập**:

- **Hàng theo**: **Track** (mỗi track một hàng, tối đa **Số hàng tối đa** track) hoặc **Cao độ** (mỗi cao độ một hàng, bỏ track trống). Với **Cao độ**, nhóm **Dải cao độ** chọn **Vừa các nốt** hoặc **Tự đặt** (**Nốt thấp nhất (MIDI)**, **Nốt cao nhất (MIDI)**); dải rộng hơn **Số hàng tối đa** thì nhiều cao độ chung một hàng.
- **Khoảng hiện**: **Cả bài** (**Số cột** chia đều độ dài bài, ô sáng khi có nốt bắt đầu trong cột) hoặc **Quanh vạch phát** (mỗi cột một bước của **Lưới** 1/4, 1/8, 1/16, 1/32; lưới cuộn theo nhạc, vạch phát đứng yên ở **Vị trí vạch phát**; ô sáng suốt độ dài nốt).
- **Ô sáng theo**: **Có nốt** (sáng đều), **Mật độ** (ô nhiều nốt đậm hơn) hoặc **Cường độ** (nốt mạnh đậm hơn). Hai cách sau đi từ **Ô nhạt nhất** tới đậm hết.

Nhóm **Ô**: **Hình ô** là **Ô đầy**, **Chấm vuông**, **Chấm tròn** hoặc **Thanh liền** (các ô sáng liền nhau nối thành một thanh); **Cỡ chấm, độ dày thanh**; với chấm còn có **Cỡ nốt tại vạch phát** và **Cỡ chấm theo cường độ** (nốt nhẹ nhất co tới **Cỡ chấm ở cường độ nhỏ nhất**).

Nhóm **Màu**: tô theo **Màu track** hoặc **Một màu**, **Độ đục phần sắp tới**, **Màu ô trống** (để trống thì dùng màu của hàng), **Màu ô trống ở đáy** (dải màu từ trên xuống), **Độ đục ô trống** (0 là không vẽ ô trống).

Thêm: nhóm **Lưới** (chỉ khi **Quanh vạch phát**: **Trôi mượt** cho lưới trượt liên tục như Piano Roll, tắt thì lưới nhảy từng cột; **Vạch phách**), nhóm **Nhãn** (**Nhãn hàng ở cột trái**: tên track, hoặc tên nốt C khi hàng theo cao độ), nhóm **Vạch phát** (**Màu vạch phát**, **Kiểu vạch phát** là **Vạch** hoặc **Khung cột**, **Độ dày vạch phát**) và nhóm **Số nốt đang vang** (dòng chữ phía trên lưới, mặc định `Voices: {poly}`). Ô nào không có tác dụng với lựa chọn đang chọn thì ẩn.

Muốn có hình như widget cũ:

| Giống | Đặt |
|---|---|
| Mật độ nốt | **Track**, **Cả bài**, **Mật độ**, **Ô đầy**, bật **Số nốt đang vang** |
| Tổng quan bản phối | **Track**, **Cả bài**, **Có nốt**, **Ô đầy** |
| Lưới chấm | **Cao độ**, **Quanh vạch phát**, **Có nốt**, **Chấm tròn**, **Kiểu vạch phát** là **Khung cột** |

## Sóng từng track

Sóng từng track vẽ mỗi track thành một hàng đường sóng, giống ô STEMS của video tham chiếu. Chỉ có một tệp âm thanh nên mỗi "stem" ở đây là một track của dự án, và đường sóng dựng từ **nốt** của track (cường độ các nốt đang vang), không cần nạp âm thanh. Chọn track ở **Nâng cao**; mỗi track được chọn là một hàng, theo thứ tự trong dự án (0.15.0).

Ở **Thiết lập**:

- **Số hàng tối đa** (1 đến 32; track thừa bị bỏ), **Cửa sổ (giây)** (đoạn thời gian nhìn thấy quanh vạch phát), **Độ nhám của sóng** (0 là đường bao trơn).
- Nhóm **Màu**: **Tô nổi** (hàng có nốt đang vang tô **Màu hàng đang có nốt vang**, các hàng còn lại **Màu các hàng còn lại**, thường là xám) hoặc **Màu track**; phần sắp tới mờ hơn theo **Độ đục phần sắp tới**, có thể đặt **Màu phần sắp tới**.
- Nhóm **Nhãn**: **Nhãn bên phải** là **Không**, **Viết tắt** (3 chữ cái đầu tên track, in hoa) hoặc **Cả tên** (cả tên track, cắt theo **Độ rộng nhãn**); **Cỡ chữ nhãn**.
- Nhóm **Vạch phát**: bật rồi chỉnh **Màu vạch phát**, **Độ dày vạch phát**. **Vị trí vạch phát**, **Số cột** và **Khoảng cách giữa các hàng** ở **Nâng cao**.

## Vòng cao độ: tuỳ chọn thêm

Trong **Thiết lập** của Vòng cao độ:

- **Nhãn**: **Tên nốt** hoặc **Bậc** (I, V…) theo giọng. **Cách viết bậc** đổi `VIm7` thành `vi7`.
- **Hình**: **Thanh** (như cũ) hoặc **Nút tròn**.
- **Nối các nốt đang vang**: vẽ hình nối các nốt đang vang; chỉnh **Màu hình nối** và **Độ đục phần tô**.
- **Vòng tiến độ**: **Tắt**, **Ô nhịp** hoặc **Cả bài**; chỉnh **Màu tiến độ** và **Độ dày tiến độ**.
- **Số phách quanh vòng**: hiện số phách, phách đang chơi tô màu tiến độ.
- **Màu vòng nốt bass**: khoanh nốt thấp nhất đang vang; để trống thì không khoanh.
- **Ở giữa hiện**: **Tên hợp âm** hoặc **Bậc hợp âm**. Tên và bậc ở giữa luôn trùng với widget Hợp âm (chế độ Nốt giữ), `{chord}` và `{degree}` khi chúng đọc cùng các track. Ô sáng theo nốt đang vang ngay lúc đó, nên một nốt chen rất ngắn (dưới 80 ms) có thể làm sáng ô mà tên ở giữa không đổi. Bậc đọc theo giọng lúc hợp âm vào và giữ nguyên tới hết hợp âm.
- **Dòng dưới hợp âm**: chữ nhỏ dưới hợp âm, dùng được chỗ giữ, ví dụ `BAR {bar}`.
- **Phát sáng**: mục **Độ mạnh** làm các nút đang sáng toả sáng (0 là tắt); **Màu phát sáng** để trống thì dùng màu sáng. Hình nối và vòng tiến độ không phát sáng.

## Dữ liệu lấy từ đâu

- **Tên đoạn** lấy marker của dự án: Reaper (`MARKER` và vùng), Ableton (Locators), DAWproject (Markers), MIDI (Marker). Dự án không có marker thì widget dùng **Phase** bạn đặt ở thẻ Dựng khi không chọn widget nào.
- **Lời bài hát** lấy từ MIDI (sự kiện Lyric, hoặc Text kiểu karaoke `.kar`). Dòng mới bắt đầu khi gặp `/` hoặc `\`, khi nghỉ quá lâu, hoặc khi dòng dài quá giới hạn. Dự án không có lời thì widget không hiện gì.
- **Automation** lấy từ envelope âm lượng và pan của Reaper, automation âm lượng và pan của track Ableton, và Points của DAWproject. FL Studio đọc được âm lượng và pan của kênh. File MIDI: mỗi Control Change (Mod Wheel, Expression, Sustain, Cutoff…) và Pitch Bend thành một lane riêng, tên như "Mod Wheel (CC1)" hay "Pitch Bend". Trong **Cài đặt** của widget, ô **Lane** liệt kê các lane có trong dự án theo tên; lane không có trong dự án vẫn giữ lại và ghi "không có trong dự án". Track không có lane đó thì widget không vẽ gì. Cùng các lane này dùng được ở mục **Theo nhạc** (nguồn "Lane: …") để điều khiển thuộc tính của mọi widget.
- **Pad trống** chỉ lấy track có nốt ở kênh MIDI 10 hoặc tên có "Drums"; đổi **Track dùng** thành "Mọi track" để lấy cả track khác.
- **Hợp âm:** khi để **Track dùng** ở "Track đầu tiên có nốt giai điệu" (mặc định của widget Hợp âm), widget ưu tiên track có tên Piano, Keys/Keyboard hoặc Guitar; không có thì lấy track giai điệu đầu tiên. Muốn dùng track khác, chọn thủ công ở **Nâng cao**.
- Các widget đọc nốt (Giọng, Cường độ, Vòng cao độ, Lưới nốt, Sóng từng track, Pad trống, Automation) có mục chọn track ở **Nâng cao**.

## Cách ghi tên nốt

Khi không chọn widget nào, mục **Cách ghi tên nốt** đổi tên nốt và hợp âm cho mọi widget cùng lúc:

- **Hệ ghi**: chữ cái (C D E), solfège (Do Re Mi) hoặc kiểu Đức (H thay B, Cis, Es).
- **Nốt đen**: ghi bằng dấu thăng (C♯) hoặc dấu giáng (D♭).
- **Ghi # và b thay cho ♯ và ♭**: bật nếu phông bạn dùng không có hai ký tự đó.
- **Đô giữa**: C4 (chuẩn) hoặc C3 (kiểu Yamaha).

Để trống ở "Mặc định" thì giữ cách ghi như trước.

## Mẹo

- Chữ trong các widget này là mẫu có chỗ giữ, như ở [Chèn số liệu vào chữ](08-cho-giu.md). Ví dụ Giọng dùng `{key}`, `{scale}`, `{confidence}`; Tên đoạn dùng `{section}`, `{next}`, `{next_in}`, `{section_no}`, `{section_elapsed}`; dòng số nốt đang vang của Lưới nốt dùng `{poly}`.
- Mức âm (`{level}`…) cần tệp âm thanh; không có âm thanh thì hiện "—".
- Chữ "major" và "minor" của widget Giọng là chữ bạn sửa được (mục Nâng cao), nên đổi thành "trưởng" và "thứ" tuỳ ý.
- Khung ở thẻ Dựng và video xuất ra giống hệt nhau: mọi widget này chỉ phụ thuộc thời điểm đang xem.

## Chuyển động cho mọi widget

Không riêng widget phân tích: **mọi widget** (Piano Roll, chữ, phổ, hạt, bản nhạc…) có mục **Chuyển động** khi bạn chọn nó ở thẻ Dựng.

- **Hiệu ứng vào**: chạy ở đầu mỗi khoảng hiển thị của widget (là các thanh của widget trên Timeline, xem [Khoảng hiển thị](03-chinh-sua.md#khoảng-hiển-thị)); widget không giới hạn khoảng thì chạy ở đầu bài. Chọn một kiểu (mờ dần, trượt từ trái/phải/trên/dưới, bật to dần, phóng từ lớn, rơi xuống, xoay vào, nảy vào, vọt quá rồi về, lò xo, lấy đà rồi trượt vào, hoặc lộ dần bằng mặt nạ: từ trái sang phải, phải sang trái, trên xuống, dưới lên, quét như kim đồng hồ, mở từ tâm) và độ dài tính bằng giây.
- **Hiệu ứng ra**: chạy ngay trước cuối khoảng hiển thị, cùng các kiểu như trên. Kiểu nảy, vọt, lò xo và lộ bằng mặt nạ chạy ngược lại khi ra (lộ từ trái sang phải thì khi ra khép lại từ phải sang trái); kiểu nảy, vọt, lò xo và lấy đà có đường đi riêng nên bỏ qua đường cong của ô easing.
- **Lặp theo nhịp**: thở, bồng bềnh, đung đưa, nảy theo nhịp, nhấp nháy, lắc, rung ngẫu nhiên, qua lại hai bên, giật rung (tắt dần), bẹp và giãn, nảy như quả bóng. Chỉnh **Mạnh nhẹ** và **Lặp mỗi** (tính bằng phách hoặc giây). Tính bằng phách thì đổi tempo vẫn khớp nhịp.

Các chuyển động có thể dùng chung: ví dụ hiệu ứng vào "Trượt từ trái" và lặp "Nảy theo nhịp" cho cùng một widget. Chuyển động xoay và co giãn quanh **điểm neo** của widget. Khung ở thẻ Dựng và video xuất ra giống hệt nhau.

## Hoạt hình của từng nốt

Piano Roll còn có mục **Hoạt hình của nốt** trong **Thiết lập**: mỗi nốt đi qua bốn pha (đang tới, chạm, đang kêu, vừa tắt) với kiểu bạn chọn: bật to dần, mờ và co giãn, rơi và nảy, bay lên, biến hình (chấm thành thanh), vỡ thành mảnh bay ra khi tắt, nảy khi chạm, gợn sóng khi chạm (một vòng tròn toả ra từ đầu nốt). Chọn **Không** thì nốt chỉ trôi như cũ. Chọn **Tuỳ chỉnh** thì hiện hộp **Tự dựng chuyển động nốt**: một khung xem trước nốt lặp lại và bốn hàng **Đang tới**, **Chạm**, **Đang kêu (theo nhịp)**, **Vừa tắt**. Mỗi hàng có **Độ dài (ms)** và **Easing** (riêng hàng đang kêu không có hai ô này) cùng tám ô: **Co giãn ngang**, **Co giãn dọc**, **Dời ngang**, **Dời dọc** (tính theo chiều cao nốt), **Độ đục**, **Xoay (độ)**, **Vòng gợn (0–1)** (một vòng toả ra từ đầu nốt trong hàng đang tới và chạm, từ cuối nốt trong hàng vừa tắt; cần **Độ dài** lớn hơn 0, hàng đang kêu không có ô này) và **Phát sáng (0–1)** (thêm quầng sáng cho nốt, cần Phát sáng và Bán kính phát sáng của nốt lớn hơn 0 mới thấy). Ở ô **Easing**, chọn **Đường cong riêng** để hiện đồ thị Bezier: kéo hai tay nắm hoặc nhập x1, y1, x2, y2. Phong cách **Note Motion Starter** trong thẻ [Thư viện](12-thu-vien.md) là điểm xuất phát. Ô là trạng thái ở đầu hoặc cuối pha so với nốt bình thường (co giãn 1, dời 0, độ đục 1, xoay 0): **Đang tới** bắt đầu từ giá trị ấy rồi về bình thường đúng lúc nốt bắt đầu; **Chạm** bắt đầu từ giá trị ấy lúc nốt chạm vạch rồi về bình thường; **Đang kêu** dao động quanh bình thường một chu kỳ mỗi nhịp; **Vừa tắt** đi từ bình thường tới giá trị ấy sau khi nốt tắt. **Đặt lại** trả về bộ khởi đầu. **Chia sẻ thành preset…** trong hộp này tải gói `.dawviz-preset.zip` chứa riêng chuyển động đó (xem [Cài đặt](04-cai-dat.md)); mở gói như vậy bằng nút **Thêm preset từ tệp** thì Piano Roll chuyển sang **Tuỳ chỉnh** với dữ liệu trong gói. Đổi sang kiểu khác thì dữ liệu tự dựng vẫn được giữ để chọn lại. Muốn nốt rơi từ trên xuống, đặt **Góc chảy nốt** của Piano Roll (xem [Dựng: lớp, timeline và keyframe](03-chinh-sua.md#hình-thức-nốt)).

## Hoạt hình thuộc tính

Muốn một thuộc tính **đổi theo thời gian hoặc theo nhạc** thay vì đứng yên, dùng tầng keyframe của panel **Timeline và keyframe** ở đáy thẻ Dựng (Ctrl+J mở Timeline): nhấp đúp thanh của widget trên Timeline, hoặc bấm **Keyframe** ở đầu bảng bên phải. Thuộc tính nào là số hoặc màu cũng animate được. Nhóm **Biến đổi** có **Vị trí** (X và Y chung một dòng, một keyframe cho cả hai), **Tỉ lệ** (phần trăm, 100 là nguyên cỡ; phóng to/thu nhỏ cả widget quanh điểm neo), **Xoay** và **Độ đục**. Các thuộc tính còn lại (mọi ô số hay ô màu trong **Thiết lập** của widget) được gom thành nhóm gấp được: widget có nhóm trong **Thiết lập** (ví dụ Bản nhạc: **Bản nhạc**, **Màu**, **Phóng to khi phát**, **Phát sáng**, **Quầng**…) dùng đúng các nhóm đó; widget khác gom theo loại: **Vạch phát**, **Bàn phím**, **Lưới**, **Nốt**, **Phát sáng**, **Màu**, **Khung**, **Thời gian**, **Hiệu ứng chữ**, **Chữ**, **Chung**. Preset cũ có animate Rộng/Cao thì hai dòng đó cũng hiện.

### Đặt keyframe

1. Chọn widget trên khung hoặc trên Timeline, rồi mở keyframe của nó (nhấp đúp thanh, hoặc bấm **Keyframe** bên phải). Timeline hiện các thuộc tính của nó.
2. Đưa vạch phát tới thời điểm muốn đặt: phát nhạc, hoặc nhấp/kéo trên thước thời gian của Timeline.
3. Bấm **đồng hồ** ở đầu dòng thuộc tính. Một keyframe được đặt tại vạch phát với giá trị hiện tại.
4. Đưa vạch phát tới thời điểm khác rồi gõ giá trị mới vào ô giá trị của dòng đó (hoặc kéo trên ô). Keyframe mới được thêm tại vạch phát. Nút hình thoi giữa hai nút tam giác cũng thêm keyframe tại vạch phát (bấm lại để xoá). Muốn đặt keyframe cho nhiều dòng cùng lúc, nhấn vào nút hình thoi của một dòng rồi kéo xuống (hoặc lên) qua các dòng khác; dòng đi qua được tô sáng, thả chuột là xong (một bước hoàn tác). Bắt đầu ở dòng đã có keyframe tại vạch phát thì kéo sẽ xoá; hai nút tam giác đưa vạch phát tới keyframe trước hoặc sau.

**Kéo trên khung:** khi Vị trí, Xoay (hoặc Rộng/Cao) đã bật đồng hồ, kéo, xoay hay đổi cỡ widget trên khung (hoặc gõ vào ô X, Y, W, H, Góc ở cột bên phải) sẽ đặt keyframe tại vạch phát thay vì dời widget cố định. Cách nhanh để làm chuyển động: đưa vạch phát tới một chỗ, kéo widget; đưa tới chỗ khác, kéo tiếp. Khung chọn trên khung luôn đi theo chỗ widget đang ở tại vạch phát, kể cả khi **Tỉ lệ** đang đổi (kéo khung lúc đó vẫn đổi đúng cỡ gốc).

**Bật/tắt và lựa chọn:** ô đánh dấu (vd. Hiện thời gian), ô chọn và chữ cũng có đồng hồ. Giá trị của chúng không chạy dần mà **đổi đúng tại keyframe** (giữ tới keyframe kế). Chúng không chạy theo nhạc và không có đường cong.

**Piano roll:** ngoài vị trí, xoay, tỉ lệ, độ đục, Piano roll animate được số giây trên khung, vị trí, độ dày, độ dài, phát sáng, màu và việc hiện vạch phát, góc chảy nốt, bàn phím (màu phím nhấn, độ đậm tô thang âm), lưới ô nhịp (độ đục, màu), và kiểu nốt chung (độ đục, bo góc, độ cao, phát sáng, màu).

**Sao chép và dán:** chọn keyframe rồi Ctrl+C; đưa vạch phát tới chỗ khác (hoặc chọn widget khác) rồi Ctrl+V. Keyframe sớm nhất rơi vào vạch phát, các keyframe khác giữ khoảng cách. Thuộc tính mà widget đích không có thì bị bỏ qua.

Bấm đồng hồ lần nữa để bỏ hoạt hình của thuộc tính đó (xoá mọi keyframe của nó). Nút phễu ở góc trên chỉ hiện những thuộc tính đang animate (phím U).

### Sửa keyframe trên Timeline

- **Chọn:** bấm vào hình thoi. Giữ Shift (hoặc Ctrl/⌘) để chọn thêm. Kéo trên chỗ trống của Timeline để chọn bằng khung. Ctrl+A chọn mọi keyframe của widget.
- **Dời:** kéo hình thoi sang trái hoặc phải; mọi keyframe đang chọn đi cùng. Keyframe tự bắt vào vạch phát, keyframe khác và các phách của bài; khi đang bắt dính có một vạch dẫn màu xanh. Giữ Alt khi kéo để đặt tự do. Alt+mũi tên trái/phải dời từng khung (thêm Shift: từng giây).
- **Thêm:** nhấp đúp vào dòng của thuộc tính tại thời điểm muốn đặt.
- **Xoá:** chọn (nhấp, Ctrl+nhấp hoặc kéo hộp trên chỗ trống) rồi nhấn Delete, hoặc dùng nút **Xoá keyframe** ở cột Thiết lập; số trong ngoặc là số hình thoi đang chọn.
- **Tua tới keyframe:** kéo trên thước thời gian, vạch phát tự bắt vào keyframe (chấm nhỏ trên thước); giữ Alt để tua tự do.
- **Xem gần hơn:** giữ Ctrl rồi cuộn chuột trên Timeline, hoặc dùng nút phóng to, thu nhỏ, **Vừa cả bài** ở góc trên.

Hình dạng keyframe cho biết cách giá trị đi tiếp tới keyframe sau: hình thoi là đều, hình vuông là giữ rồi nhảy, hình tròn là cong mượt. Keyframe đang chọn có màu nổi bật. Chấm nhỏ dưới keyframe nghĩa là keyframe gắn theo nhạc (phách, ô nhịp); kéo hay dời nó (kể cả Alt+mũi tên) thì nó vẫn bám theo nhạc, không đổi thành giây.

### Chỉnh đường cong

Khi chọn keyframe, mục **Keyframe** hiện đầu tiên ở cột bên phải:

- **Thời điểm** và **Giá trị** (khi chọn một keyframe).
- **Đường cong đi tới keyframe**: đồ thị ngang là thời gian, dọc là giá trị. Kéo hai tay nắm tròn để chỉnh cách giá trị đi tới keyframe này (chậm rồi nhanh, vọt quá rồi về…). Đường đều cũng có hai tay nắm, nằm trên đường chéo ở 1/3 và 2/3, giống như ở Đồ thị của Timeline. Đường cong có tên không phải bezier (nảy, đàn hồi, bậc thang…) hiện tay nắm nét đứt: đó là đường bezier gần giống nhất; kéo nó thì đường cong đổi thành bezier riêng. Giữ nguyên đường "giữ" thì không có tay nắm. Bốn ô **x1, y1, x2, y2** bên dưới cho gõ số chính xác. Keyframe đầu tiên chưa có đoạn nào đi tới nên không chỉnh được đường cong.
- **Đường cong**: chọn nhanh một đường cong có sẵn (đều, bật vọt, nảy, lò xo…). Mỗi mục có hình thu nhỏ của đường cong cạnh tên, như ở **Thư viện easing**.
- **Giữa các keyframe**: đều, giữ rồi nhảy, hoặc cong mượt.
- **Sau keyframe cuối**: giữ nguyên, lặp lại, tới lui, hoặc lặp và cộng dồn.

Nút ↺ cạnh **Đường cong**, **Giữa các keyframe**, **Sau keyframe cuối** đưa ô đó về mặc định (đều, đều tới keyframe kế, giữ nguyên). **Bỏ chọn** (hoặc Esc trên Timeline) đóng mục **Keyframe**. Chọn hình thoi của Vị trí thì mục này có hai ô **Giá trị X** và **Giá trị Y**.

Chọn nhiều keyframe rồi đổi một ô thì mọi keyframe đang chọn đổi theo; ô nào các keyframe đang khác nhau sẽ ghi **Nhiều giá trị**. Màu chuyển mượt, không bị xỉn ở giữa.

### Đồ thị (Graph Editor)

Nút **Danh sách / Đồ thị** ở góc phải thanh tiêu đề Timeline đổi cách xem. **Đồ thị** vẽ đường cong của dòng đang chọn (Vị trí có hai đường: x nét liền, y nét đứt):

- **Giá trị**: trục dọc là giá trị theo thời gian. Kéo ô vuông để dời keyframe theo thời gian và đổi giá trị cùng lúc; giữ Shift khi kéo để chỉ đi một chiều. Keyframe tự bắt vào vạch phát, phách, keyframe khác, từng khung hình và số tròn; giữ Alt để đặt tự do. Chọn keyframe thì hiện tay cầm tròn của hai đoạn hai bên; kéo tay cầm để chỉnh đường cong của đoạn đó. Đoạn đi đều cũng có hai tay cầm (ở 1/3 và 2/3 của đoạn, trên đường thẳng). Đoạn dùng đường cong có tên không phải bezier (nảy, đàn hồi…) hiện tay cầm rỗng nét đứt, rê chuột để xem chú thích: đó là bezier gần giống nhất, kéo tay cầm thì đoạn đổi thành bezier riêng. Đoạn "giữ" không có tay cầm.
- **Tốc độ**: trục dọc là giá trị đổi nhanh tới đâu (mỗi giây). Kéo tay cầm sang ngang để đổi độ ảnh hưởng, lên xuống để đổi vận tốc.
- **Gia tốc**: tốc độ đang tăng hay giảm nhanh tới đâu. Chỉ để xem; muốn sửa thì về **Giá trị** hoặc **Tốc độ**.
- **Thuộc tính**: đánh dấu thêm dòng để vẽ chung một đồ thị. Mỗi đường có kiểu nét riêng (liền, đứt, chấm…) và tên ở mép phải. Chọn và kéo keyframe trên đường nào cũng được.
- **Chuẩn hoá**: co mỗi đường về 0–100% theo tầm riêng của nó, để so các đường có số rất khác nhau. Kéo vẫn ghi giá trị thật.
- **Trước khi sửa**: hiện đường cong trước lần sửa gần nhất, mờ và nét đứt. Lúc đang kéo thì luôn hiện.
- **Làm phẳng**: đặt vận tốc vào và ra của keyframe đang chọn bằng 0 (chậm dần vào, chậm dần ra). **Thẳng hàng**: cho vận tốc vào bằng vận tốc ra để đường đi qua keyframe liền mạch.
- Tay cầm của keyframe thẳng hàng đi cùng nhau: kéo một bên thì bên kia theo. Bật **Tách tay cầm**, hoặc giữ Ctrl (⌘ trên Mac) khi kéo, để kéo riêng một bên.
- **Giữa các keyframe**: đặt cách đi tiếp cho mọi keyframe đang chọn (đều tới keyframe kế, giữ rồi nhảy, cong mượt).
- Kéo trên chỗ trống của đồ thị để vẽ khung chọn mọi keyframe bên trong (giữ Shift để thêm vào vùng chọn). Khi chọn từ hai keyframe trở lên, một khung nét đứt bao quanh chúng: kéo mép trái hoặc phải để dãn hay thu chúng theo thời gian. Mép bên kia đứng yên; giữ Ctrl (⌘) để dãn quanh vạch phát. Mép kéo bắt dính như keyframe (Alt để tự do). Keyframe đặt theo phách hay ô nhịp vẫn theo phách, ô nhịp.
- **Chuyển thành keyframe**: hiện khi dòng đang chọn đi theo nhạc hoặc dùng biểu thức. Nút này đổi dòng đó thành keyframe thật (mỗi khung một mẫu, trong khoảng lớp đang hiện), chỉ giữ keyframe cần thiết. Nếu quá 256 keyframe thì ngưỡng được nới ra và có dòng báo nới bao nhiêu.
- **Vào / Ra**: khi chọn một keyframe, hai cặp ô bên phải cho gõ **vận tốc** (đơn vị mỗi giây) và **độ ảnh hưởng** (%) của đoạn đi vào và đoạn đi ra. Đoạn đều có ảnh hưởng 0%: đặt ảnh hưởng trước thì tay cầm mới tách khỏi keyframe để kéo được.
- **Sao chép easing / Dán easing**: chép đường cong đi tới keyframe đang chọn, rồi dán vào các keyframe khác.
- **Thư viện easing**: chọn một đường cong có hình thu nhỏ để áp cho keyframe đang chọn; mục **Dựng sẵn** có đủ các kiểu như ô **Đường cong** (cả nảy, đàn hồi, giữ…) và áp đúng kiểu đã chọn. **Lưu đường cong này** thêm đường cong của keyframe đang chọn vào mục **Đã lưu** (nhớ trên máy này). Nút này và **Chia sẻ thành preset…** chỉ dùng được khi đường cong đó là dạng cubic-bezier; với nảy, đàn hồi, giữ… nút tắt (rê chuột để xem lý do). Ô **Chia sẻ thành preset…** trong thư viện tải đường cong của keyframe đang chọn thành gói `.dawviz-preset.zip` (kèm đồ thị đường cong làm ảnh xem trước nếu để tick **Kèm ảnh xem trước**); người nhận mở gói bằng nút **Thêm preset từ tệp** và đường cong vào mục **Đã lưu**.

Cuộn chuột để đi ngang theo thời gian, Ctrl+cuộn để phóng to quanh con trỏ, nút **Vừa các đường cong** để xem lại toàn bộ. Delete, Ctrl+A, Esc dùng như ở Danh sách; mũi tên trái/phải trên keyframe dời một khung (thêm Shift: một giây), lên/xuống đổi giá trị. Thuộc tính màu không có đồ thị; dùng Danh sách.

### Chạy theo nhạc

Bấm tên một thuộc tính trên Timeline (không bấm keyframe), rồi ở mục **Keyframe** bên phải chọn **Theo nhạc**. Giá trị chạy theo một nguồn dữ liệu của bài: phách, ô nhịp, tiến độ bài, số nốt đang vang, nốt mạnh nhất đang vang, nốt vừa chạm (vọt lên rồi tắt dần), automation âm lượng hoặc pan của track, độ to của âm thanh, âm trầm / âm trung / âm cao của âm thanh (20–250 Hz, 250 Hz–2 kHz, 2–16 kHz; ví dụ đèn nháy theo trống bass), nốt trầm / giữa / cao vừa chạm (dưới C3, C3–B4, từ C5; chỉ tính các track của widget). Bạn đặt khoảng nguồn chạy từ đâu tới đâu và giá trị tương ứng, ví dụ độ phát sáng từ 0 tới 1 khi nốt vừa chạm. Trên Timeline, thuộc tính đó hiện một thanh **Theo nhạc** thay cho keyframe. **Bỏ hoạt hình** đưa thuộc tính về giá trị đứng yên.

**Gắn nhạc nhanh:** cạnh mỗi ô số và ô màu trong **Thiết lập**, và cuối mỗi dòng thuộc tính trên Timeline, có nút hình nốt nhạc (♪). Bấm vào chọn một công thức có sẵn, khỏi phải tự chọn nguồn và khoảng: **Chạy theo tiến độ bài** (ví dụ **Cắt nét · Cuối** của lớp Hình thành vòng hay thanh tiến độ), **Đập theo phách** (phóng lên đầu mỗi phách rồi lắng xuống), **Nháy khi có nốt**, **Theo độ to**, **Theo âm trầm**, **Lắc lư mỗi 2 giây**; với ô màu còn **Đổi màu theo phách** và **Đổi màu theo ô nhịp** (bốn màu quanh vòng sắc, bắt đầu từ màu hiện tại). Kết quả là hoạt hình thường, chỉnh tiếp ở Timeline; ô đã có hoạt hình thì nút nốt nhạc đổi sang nền đậm và có thêm **Bỏ hoạt hình**. Ctrl+Z hoàn tác.

Giá trị luôn được giữ trong miền hợp lệ của thuộc tính: kéo quá giới hạn thì dừng ở giới hạn chứ không làm hỏng hình. Hai thuộc tính khác nhau chạy độc lập, và khung ở thẻ Dựng giống hệt video xuất ra. Bản nhạc chỉ nhận vị trí, cỡ, góc, tỉ lệ và độ đục (đổi thuộc tính bản nhạc phải viết lại bản nhạc).

### Biểu thức

Ở mục **Keyframe**, chọn **Biểu thức** rồi gõ một công thức tính giá trị theo thời gian và theo nhạc, giống expression của After Effects. Ví dụ:

- Độ đục thở theo phách: `0.5 + 0.5 * sin(beat.phase * TAU)`
- Vị trí x trôi dần và rung khi có nốt mạnh: `value + t * 20 + wiggle(6, note.velocity / 20)`
- Màu theo cao độ: `mix(#4aa8f5, #ff6b9d, smoothstep(48, 72, note.pitch))`
- Hiện/ẩn mỗi ô nhịp lẻ: `bar.index % 2 == 1`
- Mờ dần nửa giây sau khi nốt tắt: `note.active ? 1 : clamp(1 - note.sinceEnd / 0.5, 0, 1)`
- Đi theo lớp "Tiêu đề", lệch xuống 40: `layer.Tieu_de.y + 40`

Dữ liệu đọc được: `t` (giây), `beat.phase`, `bar.phase`, `beat.index`, `bar.index`, `bar.bpm`, `time.progress`, `notes.count`, `note.velocity`, `note.pitch`, `note.hit`, `note.active`, `note.sinceEnd` (số giây kể từ khi nốt gần nhất tắt), `track.volume`, `track.pan`, `audio.level`, `value` (giá trị đang đặt của thuộc tính), `width`, `height`, `clone.index`, `clone.count`, `echo.index` (số thứ tự bản sao, số bản, số thứ tự vệt; xem [Nhân bản và vệt](03-chinh-sua.md#nhân-bản-và-vệt-nâng-cao)). Hàm: toán (`sin`, `clamp`, `mix`, `smoothstep`, `map`, `linear`…), `ease(x, "easeOutCubic")`, `random()`, `noise(x)`, `wiggle(tần_số, biên_độ)`, `oscillate(tần_số, biên_độ, "sine")`, màu (`rgb`, `hsl`, `oklch`, `lighten`, `darken`), vec2. Biến riêng: `let a = …;` ở đầu.

**Đọc lớp khác:** `layer.<tên lớp>.x` (cũng `y`, `width`, `height`, `rotation`, `opacity`, `scale`) cho vị trí, cỡ, góc, độ đục hoặc tỉ lệ *đang thấy* của một lớp khác, kể cả khi lớp đó đang có keyframe. Tên lớp viết liền: bỏ dấu, dấu cách và ký tự lạ thành `_` (lớp "Tiêu đề 2" là `layer.Tieu_de_2`); lớp chưa đặt tên thì dùng id (`layer.piano_roll_1`). Gõ `layer.` để chọn trong danh sách. Không có lớp tên đó thì ô ghi cảnh báo và giá trị đọc ra là 0. Hai lớp đọc vòng lẫn nhau (hoặc một lớp đọc chính nó) thì ô cảnh báo **vòng phụ thuộc**; khi phát, trong vòng đó dùng giá trị đang đặt của lớp và biểu thức bị tắt như biểu thức lỗi.

**Dùng lại keyframe của chính thuộc tính:** chuyển một thuộc tính đang có keyframe sang **Biểu thức** thì các keyframe được giữ (một bước hoàn tác), dưới ô ghi đang giữ mấy keyframe; bấm lại **Keyframe** là có lại đúng như cũ. `valueAt(giây)` cho giá trị keyframe tại thời điểm đó, ví dụ `valueAt(t - 0.5)` đi trễ nửa giây, `valueAt(t) + wiggle(4, 10)` giữ chuyển động rồi rung thêm; ô **Sau keyframe cuối** đã chọn trước đó vẫn áp dụng. `loop("cycle")` (lặp lại), `loop("pingpong")` (tới lui), `loop("offset")` (lặp và cộng dồn) cho giá trị keyframe tại thời điểm hiện tại, lặp cả sau keyframe cuối lẫn trước keyframe đầu. Thuộc tính không có keyframe thì hai hàm cho giá trị đang đặt; hai hàm chỉ đọc số (không đọc keyframe màu hay bật/tắt). **Chuyển thành keyframe** thay chúng bằng keyframe mới; chọn **Theo nhạc** thì bỏ chúng.

**Gõ nhanh:** gõ vài chữ thì hiện danh sách gợi ý (hàm kèm cách gọi và một câu giải thích, biến, lớp; trong `ease(x, "…")` gợi ý tên đường cong). Mũi tên lên/xuống để chọn, **Enter** hoặc **Tab** để chèn, **Esc** để đóng; **Ctrl+Space** mở lại danh sách. Khi không có danh sách, **Enter** lưu, **Shift+Enter** xuống dòng, **Esc** bỏ phần vừa gõ. Chữ trong ô được tô theo loại: hàm chữ đậm, số và màu nhạt hơn, chú thích `// …` nghiêng; phần sai gạch chân lượn sóng đỏ.

**Chuyển thành keyframe:** dưới ô biểu thức, chọn **Theo khung** (lấy mẫu mỗi khung hình, đặt số **Khung mỗi giây**) hoặc **Theo phách** (đặt **Mẫu mỗi phách**; keyframe ghi theo phách nên đổi tempo vẫn khớp nhạc), đặt **Bỏ bớt trong ngưỡng (%)** rồi bấm **Chuyển thành keyframe**. Ứng dụng tính biểu thức suốt bài, chỉ giữ những keyframe cần để đường cong lệch không quá ngưỡng, và thay biểu thức bằng keyframe trong một bước (Ctrl+Z hoàn tác). Mỗi thuộc tính tối đa 256 keyframe: nếu cần nhiều hơn, ngưỡng được tự nới và dòng báo nói ngưỡng mới. Dùng khi muốn chỉnh tay tiếp trên Timeline hoặc gửi preset không có biểu thức. Cần mở dự án trước, và biểu thức phải đúng.

Gõ sai thì ô viền đỏ và ghi lỗi gì, ở ký tự nào; biểu thức chỉ được lưu khi đúng (Enter hoặc rời ô). Ngẫu nhiên luôn giống nhau mỗi lần phát, nên khung ở thẻ Dựng giống hệt video xuất ra. Nếu biểu thức cho ra số không dùng được (ví dụ chia cho 0), thuộc tính dùng giá trị đang đặt, và ứng dụng tắt biểu thức đó trong phiên làm việc này: một dải báo hiện ở mép trên khung video ("Đã tắt … biểu thức bị lỗi"), khung ở thẻ Dựng và video xuất đều dùng giá trị đang đặt. Dự án và preset không bị sửa. Bấm **Bật lại** để thử lại tất cả; sửa lại chính biểu thức đó thì nó tự bật lại; mở dự án khác thì danh sách được xoá. Lựa chọn và chữ không dùng được biểu thức.

### Từng phần tử bên trong lớp

Lớp **Phổ tần**, **Piano Roll** và **Ô chữ** cho animate riêng từng phần tử bên trong: từng cột của phổ (theo dải tần, cột 1 là trầm nhất; dùng với kiểu Cột, Chấm, Dạng sóng và chấm đỉnh), từng track của Piano Roll (mọi nốt của track, track 1 là track đầu trong dự án), từng ký tự, từ hoặc dòng của Ô chữ (sau khi chỗ giữ đã thay; khoảng trắng không tính).

Cách thêm: bấm tên một thuộc tính bất kỳ trên Timeline, ở mục **Keyframe** đặt **Áp cho** thành **Phần tử**, rồi chọn:

- **Loại** (chỉ Ô chữ): **Ký tự**, **Từ** hoặc **Dòng**.
- **Phạm vi**: **Tất cả**, **Một** (gõ **Số thứ tự**) hoặc **Khoảng** (gõ **Từ** và **Đến**). Một hoạt hình nhận tối đa 256 phần tử.
- **Thuộc tính**: **Màu**, **Độ đục**, **Dời ngang**, **Dời dọc**, **Tỉ lệ (%)** hoặc **Xoay**. Tỉ lệ và xoay quanh tâm của chính phần tử.
- **Lệch thời gian (giây)**: lớn hơn 0 thì mỗi phần tử bắt đầu chậm hơn phần tử trước bấy nhiêu giây. **Thứ tự**: **Theo số**, **Ngược**, **Từ giữa** hoặc **Ngẫu nhiên** (đặt **Hạt giống ngẫu nhiên**; cùng hạt giống luôn ra cùng thứ tự).

Rồi bấm **Keyframe**, **Theo nhạc** hoặc **Biểu thức** như với thuộc tính thường. Hoạt hình mới hiện trên Timeline trong nhóm **Phần tử** với tên như "Cột 3–8 · Màu"; bấm dòng đó để sửa giá trị và **Lệch thời gian**. Trong biểu thức, `index` là số thứ tự của phần tử (đếm từ 0) và `count` là số phần tử cùng loại, ví dụ dời dọc thành bậc thang: `index * 6`. Hoạt hình phần tử dùng chung giới hạn 24 hoạt hình của lớp. Khi **Hiệu ứng chữ** của Ô chữ đang bật, chỉ chọn được theo đơn vị của hiệu ứng đó hoặc lớn hơn (hiệu ứng theo từ thì chọn được từ và dòng, không chọn được ký tự).
