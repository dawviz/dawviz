---
doc: CLOSED-DAW-FORMATS.md
doc_title: "Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**"
section: "2. Nguồn đã kiểm (2026-11-29)"
path: "2. Nguồn đã kiểm (2026-11-29)"
chunk: 2-nguon-da-kiem-2026-11-29.md
source_lines: 14-32
source_sha1: 7558ff47a7
ids: []
---
## 2. Nguồn đã kiểm (2026-11-29)

| Định dạng | Repo | Giấy phép | Dùng thế nào | Ghi chú |
|---|---|---|---|---|
| Logic | CraigStuntz/LogicFiles | MIT | đọc hiểu | Vỏ gói, plist; `ProjectData` chưa phân tích. Có 3 gói mẫu Logic 12.0.1 |
| Logic | Evilander/logic2ableton (`docs/reverse-engineering-logic-pro-midi.md`) | MIT | đọc hiểu | Nốt, vùng, tempo, nhịp, marker, mixer. Chữ ký 15 byte trong bài viết **không khớp** byte thật (nốt cuối mỗi vùng có cờ 0x81); dùng mô hình "đơn vị 16 byte" trong mã của họ |
| Logic | jonkubis/LogicProFormatWriter | MIT | đọc hiểu, kiểm chéo bố cục | Bộ ghi tệp; tài liệu `PROJECTDATA_FORMAT.md` rất dài; ~60 fixture Logic 11.2.2/12.0.1 |
| Logic | rhydlewis/lpx-explorer | GPL-3.0 | chỉ đọc | TypeScript (không phải Rust như ghi chú ban đầu); dò theo mỏ neo, ít giá trị cho nốt |
| Pro Tools | zamaudio/ptformat | LGPL-2.1+ | chỉ đọc | Nguồn gốc của hầu hết kiến thức công khai (Damien Zammit, Robin Gareus); 8 tệp mẫu PT5–12 và đầu ra mong đợi |
| Pro Tools | sebedard-creator/pt_api | LGPL-2.1+ | chỉ đọc | Marker, automation âm lượng/pan, timecode. Không có MIDI, tempo. NOTICE ghi đang rà soát nguồn gốc mã |
| Pro Tools | Evilander/logic2ableton (`docs/reverse-engineering-pro-tools-sessions.md`) | MIT | đọc hiểu | Tóm tắt XOR, cây khối, MIDI 35 byte, đơn vị 960 000 tick/phách |
| Pro Tools | jacobtodd/protools-to-logic | không rõ (README ghi "Non-Commercial") | không dùng | Không thêm gì so với ptformat; chỉ audio |
| Cubase | schwifty00/CubaseTools | MIT | đọc hiểu, độ tin thấp phần nốt | Mixer, tempo, nhịp; ba mô tả nốt trong repo mâu thuẫn nhau, test dựng byte giả |
| Cubase | fgimian/cubase-project-plugins | MIT | đọc hiểu | Rust (không phải Go); header phiên bản + plugin; 15 tệp mẫu Cubase SX3…14 (dự án mẫu của Steinberg) |
| Cubase | daniel-lynch/cpr2rpp | MIT | đọc hiểu | Cubase 12; bản ghi có tên, tempo f32, sự kiện audio; **không đọc MIDI** |
| Cubase | omeriko9/Cubase-Project-File-Reverse-Engineering | không ghi | chỉ đọc | Cubase SX2/SX3; mô tả rõ đồ thị đối tượng và bảng lớp |

Hai repo trong ghi chú ban đầu không tồn tại hoặc sai: `francois-le-ko4la/cubase-parser` (404). Ý "`.cpr` có cấu trúc rất sát OMF/AAF" không có căn cứ: AAF chỉ là định dạng Cubase và Pro Tools **xuất** được.
