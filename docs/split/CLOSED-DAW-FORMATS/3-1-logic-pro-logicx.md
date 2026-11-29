---
doc: CLOSED-DAW-FORMATS.md
doc_title: "Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**"
section: "3.1 Logic Pro (`.logicx`)"
path: "3. Tóm tắt định dạng > 3.1 Logic Pro (`.logicx`)"
chunk: 3-1-logic-pro-logicx.md
source_lines: 35-46
source_sha1: 6424415b42
ids: [WARN_LOGIC_ALTERNATIVES, WARN_LOGIC_REGION_LOOP]
---
### 3.1 Logic Pro (`.logicx`)

* **Vỏ:** gói thư mục macOS (biến thể Package và Folder). Dữ liệu ở `Alternatives/NNN/ProjectData`; bản đang dùng ghi trong `Resources/ProjectInformation.plist` (`ActiveVariant`, binary plist), vắng thì lấy `NNN` nhỏ nhất có `ProjectData`. Bỏ `Project File Backups/`, `Undo Data.nosync/`. `MetaData.plist` chỉ là bản sao hiển thị; tempo và nhịp có hiệu lực nằm trong `ProjectData`.
* **`ProjectData`:** không mã hoá, không nén, little-endian. Khung gốc 24 byte: magic `23 47 C0 AB`, mã phiên bản 2 byte (đổi theo đời Logic, đã thấy `cf09`, `d009`), u32 ở 0x10 = cỡ tệp − 24. Sau đó là dãy **bản ghi phẳng**: thẻ 4 ký tự (lưu "đảo": `gnoS`, `qSvE`, `qeSM`, `karT`, `ivnE`, `OCuA`, `qSxT`…), tiêu đề 36 byte, **cỡ tải trọng u32 ở +0x1C**; bản ghi kế = +0x24 + cỡ. Không có con trỏ tuyệt đối.
* **Thời gian:** 960 PPQ (trùng DawViz). Nốt/tempo/nhịp/marker: vị trí = 38 400 + tick (38 400 = ô nhịp 1). Vị trí đặt vùng = 34 560 + tick.
* **Sự kiện (`qSvE`):** dãy đơn vị 16 byte; đơn vị đầu mang byte trạng thái, đơn vị nối tiếp có bit 0x80 ở byte thứ 8; kết thúc bằng `F1`. Nốt (trạng thái 0x90, 32 byte): +0x04 vị trí (tương đối vùng), +0x0B velocity, +0x0C cao độ, +0x1C độ dài. Tempo (0x60, vai trò dãy 3): +0x10 = BPM × 10 000. Nhịp (0x30, vai trò 1): +0x0B số mũ mẫu số, +0x0C tử số. Marker (0x12, vai trò 0x16): tên trong `qSxT` dạng RTF.
* **Nối:** sự kiện đặt vùng (0x20, 80 byte, trong danh sách sắp xếp): +0x10 id đối tượng kênh (`ivnE`, tên ở off 194), +0x20 id `qeSM` của vùng; nốt nằm ở `qSvE` cùng idx với `qeSM`. Bỏ vùng tên bắt đầu `*` (vùng automation).
* **Mixer tĩnh:** `OCuA` fader u8 (90 = 0 dB, gain = (v/90)²), pan u8 (64 = giữa).
* **Đã kiểm trên byte thật** (6 tệp MIT, Logic 11.2.2 và 12.0.1): đi hết khung bản ghi; 3 nốt biết trước đúng tuyệt đối; tempo 137,5; nhịp 4/4 → 5/8 → 9/16 → 11/2; 3 marker và tên; 4 vùng → 4 track.
* **Trạng thái T-151 (2026-11-29, PARTIAL):** `schemas/logic.schema.json` đã đọc track, nốt vùng MIDI đặt trên timeline, tempo, nhịp, marker; nhận `ProjectData` không đuôi và ZIP chứa gói (chọn `Alternatives/*/ProjectData` có tên nhỏ nhất, cảnh báo `WARN_LOGIC_ALTERNATIVES`). Đã đối chiếu trên 6 tệp mẫu MIT (3 nốt F4b, tempo 137,5, nhịp F10, 3 marker F11, 4 track F22). Chưa làm: fader/pan tĩnh (nối track ↔ `OCuA` chưa chắc), vùng lặp (đặt một lần + `WARN_LOGIC_REGION_LOOP`), `content_start`, tắt tiếng, kênh MIDI khác 0, thả thẳng thư mục `.logicx`.
* **Chưa có:** automation theo thời gian (chưa ai ánh xạ lane → tham số), màu track (chỉ có chỉ số bảng màu), nốt mở rộng/sysex, take folder, dấu của `content_start`, kênh MIDI khác 0.
