# Mở dự án

[Mục lục](README.md) · [English](en/01-open-a-project.md)

## Mở tệp

Kéo tệp dự án thả vào giữa màn hình, hoặc bấm vào đó để chọn tệp. Khi đã có dự án đang mở, bấm **Mở tệp** ở góc trên để mở tệp khác. Nếu tệp mới không mở được, dự án cũ vẫn giữ nguyên.

Khi chưa mở dự án, thanh trên ghi **Chưa có dự án** ở chỗ tên tệp; thẻ **Chỉnh sửa**, công tắc **Cơ bản · Nâng cao** và nút **Xuất video** hiện mờ. Thẻ và công tắc vẫn bấm được (Chỉnh sửa sẽ nhắc mở dự án trước); **Thư viện** và **Cài đặt** dùng bình thường.

Ứng dụng đọc được:

| Phần mềm | Tệp |
|---|---|
| Ableton Live | `.als`, gói `.alp` |
| Reaper | `.rpp` |
| FL Studio 12 trở lên | `.flp` |
| Logic Pro | `ProjectData` (tệp bên trong gói `.logicx`) hoặc gói `.logicx` nén thành `.zip` |
| Pro Tools (bản 8 trở lên) | `.ptx`, `.ptf` |
| Steinberg Cubase (đọc một phần, chưa có nốt) | `.cpr` |
| Bitwig Studio, Studio One và các phần mềm khác lưu được DAWproject | `.dawproject` |
| Bất kỳ phần mềm nào xuất được MIDI | `.mid`, `.midi`, hoặc `.kar` (MIDI karaoke: cùng định dạng với `.mid`, lời bài hát nằm trong tệp) |

Chưa có tệp nhạc trong tay? Ở màn đầu tiên bấm **Thử với dự án mẫu** để mở một dự án có sẵn.

**FL Studio:** mở thẳng được tệp `.flp` của bản 12 trở lên. Mỗi nhạc cụ trong Channel Rack là một track, và chỉ hiện nốt của các Pattern đã được xếp lên Playlist. Clip âm thanh và plugin không được đọc, automation chỉ đọc phần âm lượng và pan của track (các loại khác bị bỏ, có cảnh báo). Tempo lấy từ tempo ban đầu của dự án; nếu bài đổi tempo giữa chừng, hãy nhập tempo ở ô **BPM** hoặc dùng bảng điểm tempo của chế độ Nâng cao (xem [Xem trước](02-xem-truoc.md)). Bản cũ hơn 12, hoặc khi muốn hiện cả Pattern chưa xếp lên Playlist: trong FL Studio chọn File → Export → MIDI file, rồi mở tệp `.mid` vừa xuất.

**Logic Pro:** dự án Logic là một thư mục `.logicx` nên không thả thẳng được. Trong Finder bấm chuột phải vào dự án và chọn **Nén** rồi thả tệp `.zip`, hoặc chọn **Hiện nội dung gói**, mở `Alternatives`, một thư mục số và thả tệp `ProjectData`. Mỗi nhạc cụ có vùng MIDI là một track; hiện nốt của các vùng MIDI đã đặt lên timeline, tempo, nhịp và các marker. Chưa đọc: âm thanh, plugin, mixer, automation, vùng lặp (chỉ hiện một lần, có cảnh báo) và nốt đặt trước ô nhịp 1. Dự án có nhiều bản thay thế (Alternatives) thì chỉ đọc bản đầu tiên theo tên và có cảnh báo. Tệp này không có tài liệu công khai nên đọc theo cách dịch ngược và mới thử trên một số dự án Logic Pro 11 và 12; nếu kết quả sai, hãy xuất MIDI từ Logic (File → Export → Selection as MIDI File) rồi mở tệp `.mid`.
**Pro Tools:** mở thẳng được tệp `.ptx` (bản 10 trở lên) và `.ptf` (bản 7 đến 9); chỉ đọc track MIDI và nốt của chúng. Ứng dụng chưa đọc được tempo và nhịp của Pro Tools nên dùng tempo dự phòng 120 BPM và có cảnh báo: hãy nhập tempo ở ô **BPM**. Audio, automation, marker và tệp `.pts` đời cũ (bản 5 và 6) chưa được đọc; khi cần, trong Pro Tools chọn File → Export → MIDI rồi mở tệp `.mid`. Bản đã thử là 8 và 12; các bản 2018 trở lên chưa có tệp để kiểm. DawViz không liên kết với Avid.
**Cubase:** tệp `.cpr` mở được nhưng **chưa đọc được nốt**: ứng dụng chỉ lấy tên các kênh mixer làm track (trống), tempo và nhịp đầu bài, và mức fader; ứng dụng báo rõ điều này khi mở. Muốn có nốt, trong Cubase 14.0.20 trở lên chọn File → Export → DAWproject rồi mở tệp `.dawproject` (bản xuất này không có đường tempo), hoặc xuất MIDI rồi mở tệp `.mid`. Tempo đổi giữa bài chưa được đọc: nhập tempo ở ô **BPM** hoặc dùng bảng điểm tempo của chế độ Nâng cao.

**Bitwig:** tệp `.bwproject` chưa mở thẳng được. Hãy lưu thành `.dawproject` (File → Export → DAWproject).

**Ableton Live:** chỉ đọc các clip ở màn Arrangement. Clip chỉ nằm ở màn Session sẽ không hiện.

**Gói `.alp`** có thể chứa nhiều bài. Ứng dụng tự chọn bài lớn nhất và báo cho bạn biết.

## Dự án Reaper dùng tệp `.mid` bên ngoài

Một số dự án Reaper không chứa nốt trong chính tệp `.rpp` mà trỏ tới các tệp `.mid` nằm cạnh. Khi đó ứng dụng hiện một khung báo thiếu tệp và liệt kê tên các tệp cần thêm.

- Bấm **Thêm tệp .mid…** hoặc thả các tệp đó vào khung. Không cần chọn lại tệp `.rpp`.
- Tệp thường nằm cạnh tệp dự án hoặc trong thư mục Media của dự án.
- Tên tệp được so không phân biệt hoa thường; dấu cách và dấu gạch dưới được coi như nhau.
- Có thể chọn cả tệp `.rpp` và các tệp `.mid` cùng lúc ngay từ đầu.

## Cảnh báo

Nếu có gì trong tệp cần bạn để ý, một dải màu vàng hiện phía trên khung xem trước, ví dụ "2 cảnh báo". Bấm vào dải để xem đủ danh sách. Mỗi cảnh báo có phần **Chi tiết kỹ thuật** nếu bạn cần gửi báo lỗi.

Cảnh báo không chặn bạn làm việc. Một số cảnh báo hay gặp:

- **Không tìm thấy tempo:** ứng dụng dùng 120 BPM. Nếu bài không ở 120 BPM, nốt sẽ lệch so với âm thanh.
- **Một số nốt không có điểm kết thúc:** những nốt đó được cho kéo đến cuối bài.
- **Một số automation chưa đọc được:** phần hình vẫn đúng, chỉ độ sáng theo automation có thể thiếu.
- Cảnh báo có ghi **[cần kiểm chứng]** là chỗ ứng dụng đã đoán cách đọc. Nếu thấy nốt lệch ở đúng chỗ đó, hãy báo lại cho chúng tôi kèm tệp nếu được.

## Định dạng cần schema

Tệp có đuôi lạ hoặc là định dạng nhị phân chưa có bộ đọc dựng sẵn (ví dụ `.flp`, `.bwproject`) thì ứng dụng hiện khung **Định dạng này cần một schema**. Bấm **Nạp schema** và chọn tệp `.json` mô tả cấu trúc tệp của bạn ([cách viết schema](https://github.com/dawviz/dawviz/blob/main/schemas/README.md)). Schema được kiểm tra trước khi dùng; không khớp thì ứng dụng báo và tệp không được đọc. Bấm **Bỏ** để gỡ schema. Schema đi cùng gói dự án khi bạn lưu.

## Không thấy nốt nào

Nếu tệp mở được nhưng báo không có nốt:

- Dự án Reaper: kiểm tra xem có thiếu tệp `.mid` bên ngoài không (xem mục trên).
- Ableton Live: kiểm tra clip có nằm ở màn Arrangement không.
- Tệp `.mid` xuất từ phần mềm khác: mở lại tệp trong phần mềm đó xem có nốt không.
