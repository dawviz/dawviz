---
doc: CLOSED-DAW-FORMATS.md
doc_title: "Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**"
section: "3. Tóm tắt định dạng"
path: "3. Tóm tắt định dạng"
chunk: 3-tom-tat-dinh-dang.md
source_lines: 33-63
source_sha1: 968bc1455a
ids: [WARN_PTX_NOTES_TRIMMED, WARN_PTX_TEMPO_UNKNOWN, WARN_TEMPO_FALLBACK]
---
## 3. Tóm tắt định dạng

### 3.1 Logic Pro (`.logicx`)

* **Vỏ:** gói thư mục macOS (biến thể Package và Folder). Dữ liệu ở `Alternatives/NNN/ProjectData`; bản đang dùng ghi trong `Resources/ProjectInformation.plist` (`ActiveVariant`, binary plist), vắng thì lấy `NNN` nhỏ nhất có `ProjectData`. Bỏ `Project File Backups/`, `Undo Data.nosync/`. `MetaData.plist` chỉ là bản sao hiển thị; tempo và nhịp có hiệu lực nằm trong `ProjectData`.
* **`ProjectData`:** không mã hoá, không nén, little-endian. Khung gốc 24 byte: magic `23 47 C0 AB`, mã phiên bản 2 byte (đổi theo đời Logic, đã thấy `cf09`, `d009`), u32 ở 0x10 = cỡ tệp − 24. Sau đó là dãy **bản ghi phẳng**: thẻ 4 ký tự (lưu "đảo": `gnoS`, `qSvE`, `qeSM`, `karT`, `ivnE`, `OCuA`, `qSxT`…), tiêu đề 36 byte, **cỡ tải trọng u32 ở +0x1C**; bản ghi kế = +0x24 + cỡ. Không có con trỏ tuyệt đối.
* **Thời gian:** 960 PPQ (trùng DawViz). Nốt/tempo/nhịp/marker: vị trí = 38 400 + tick (38 400 = ô nhịp 1). Vị trí đặt vùng = 34 560 + tick.
* **Sự kiện (`qSvE`):** dãy đơn vị 16 byte; đơn vị đầu mang byte trạng thái, đơn vị nối tiếp có bit 0x80 ở byte thứ 8; kết thúc bằng `F1`. Nốt (trạng thái 0x90, 32 byte): +0x04 vị trí (tương đối vùng), +0x0B velocity, +0x0C cao độ, +0x1C độ dài. Tempo (0x60, vai trò dãy 3): +0x10 = BPM × 10 000. Nhịp (0x30, vai trò 1): +0x0B số mũ mẫu số, +0x0C tử số. Marker (0x12, vai trò 0x16): tên trong `qSxT` dạng RTF.
* **Nối:** sự kiện đặt vùng (0x20, 80 byte, trong danh sách sắp xếp): +0x10 id đối tượng kênh (`ivnE`, tên ở off 194), +0x20 id `qeSM` của vùng; nốt nằm ở `qSvE` cùng idx với `qeSM`. Bỏ vùng tên bắt đầu `*` (vùng automation).
* **Mixer tĩnh:** `OCuA` fader u8 (90 = 0 dB, gain = (v/90)²), pan u8 (64 = giữa).
* **Đã kiểm trên byte thật** (6 tệp MIT, Logic 11.2.2 và 12.0.1): đi hết khung bản ghi; 3 nốt biết trước đúng tuyệt đối; tempo 137,5; nhịp 4/4 → 5/8 → 9/16 → 11/2; 3 marker và tên; 4 vùng → 4 track.
* **Chưa có:** automation theo thời gian (chưa ai ánh xạ lane → tham số), màu track (chỉ có chỉ số bảng màu), nốt mở rộng/sysex, take folder, dấu của `content_start`, kênh MIDI khác 0.

### 3.2 Pro Tools (`.ptx` PT10+, `.ptf` PT7–9)

* **Header 20 byte rõ:** `03`, 16 ký tự '0'/'1', cờ endian ở 0x11 (0 = little), kiểu XOR ở 0x12 (`01` PT5–9, `05` PT10+), hạt giống ở 0x13.
* **Làm rối XOR từ byte 0x14:** tìm `i` sao cho `(i × M) & 0xFF = seed` (M = 53 với kiểu 01, M = 11 với kiểu 05; kiểu 05 lấy delta = `−i & 0xFF`), bảng khoá `key[k] = (k × delta) & 0xFF`; chỉ số khoá theo byte (`off & 0xFF`, kiểu 01) hoặc theo trang 4 KiB (`(off >> 12) & 0xFF`, kiểu 05).
* **Khối:** `5A` + block_type u16 (byte cao = 0) + block_size u32 (tính từ content type) + content type u16 + nội dung. Khối con **không có chỉ mục**: quét từng byte trong vùng cha tìm `5A` hợp lệ (heuristic; một số loại khối phải coi là phẳng).
* **MIDI:** trong khối 0x2000, mỗi chunk bắt đầu bằng chuỗi `MdNLB`; u32 số sự kiện ở +11; bản ghi cố định 35 byte: +0 vị trí u40 (trừ epoch `0xE8D4A51000`), +8 cao độ, +9 độ dài u40, +17 velocity. Đơn vị **960 000 tick/phách đen** → tick DawViz = tick PT / 1000, không cần tempo. Region → chunk theo u32 ngay sau khối region; đặt lên track: 0x1058 › 0x1057 (một mục một track MIDI) › 0x1056 › 0x104F (+4 chỉ số region, +9 vị trí u40). Tên track: 0x2519 › 0x251A (có cả audio, mỗi tên hai lần).
* **Đã kiểm trên byte thật** (mẫu LGPL của ptformat, PT8 và PT12): giải XOR, phiên bản, sample rate 48 000, danh sách nốt trùng từng dòng với đầu ra mong đợi.
* **Trạng thái (T-152, 2026-11-29): PARTIAL.** Đã làm `schemas/protools.schema.json`: nốt và tên track MIDI đọc đúng từng nốt trên hai tệp mẫu LGPL (PT12 và PT8). Điều quan sát thêm khi làm: chỉ số region trong placement tính từ 0; tên track lấy ngay từ khối 0x1057 (không cần khớp tên với 0x2519); giá trị đầu của bộ ba điểm trong region (5 byte, trừ epoch) là điểm bắt đầu của region trong toạ độ chunk (mẫu PT8 có chunk lưu ở +40 000 000 tick), nên vị trí nốt = vị trí placement + (vị trí nốt − điểm đầu region); nốt trước điểm đầu region bị bỏ kèm `WARN_PTX_NOTES_TRIMMED`; độ dài region trong bộ ba **không** dùng để cắt cuối (mẫu PT8: 2 region có độ dài khác đầu ra mong đợi của ptformat) [VERIFY]. Engine: thêm `transform.keyIndexOn` (một schema nhận cả XOR kiểu 1 theo byte và kiểu 5 theo trang). Tempo/nhịp vẫn dùng `WARN_TEMPO_FALLBACK` + `WARN_PTX_TEMPO_UNKNOWN`.
* **Chưa có:** **tempo và nhịp** (không nguồn nào; ứng viên khối 0x2028 chứa "Tempo" và f64 120,0, cần tệp có tempo khác 120), kênh MIDI, màu, region compound/lặp/cắt, PT 2018 trở lên, big-endian `.pts` PT5–6. Marker và automation (đơn vị sample) chỉ có một nguồn và cần tempo để đổi.

### 3.3 Cubase / Nuendo (`.cpr`)

* **Vỏ RIFF big-endian:** `RIFF` (hoặc `RIF2`, chưa thấy trong mẫu) + cỡ + `NUND`, rồi các cặp chunk `ROOT` (tên thể hiện + tên lớp gốc: "Version"/`PAppVersion`, "Arrangement1"/`PArrangement`, "Metadata"…) và `ARCH` (kho đối tượng). Đã kiểm trên 8 tệp từ SX3 tới 14.0.30.
* **`ARCH`:** đồ thị đối tượng có **bảng lớp**: khai báo lớp mới bằng `FF FF FF FF`/`FF FF FF FE` + tên lớp; lần sau dùng tham chiếu `80 xx xx xx` (id khác nhau giữa các tệp). Vì vậy không tìm track bằng tên lớp được, cần engine có bảng lớp lúc đọc.
* **Bản ghi có tên** (mixer, cấu hình): u32 độ dài tên + tên + u16 kiểu (1 = i64, 4 = f64, 8 = chuỗi UTF-8 + BOM, 2 = container…). Tên kênh mixer, fader (`AnchorValue` = dB), pan (f32 LE trong blob panner) ổn định từ Cubase 4.5 tới 14.
* **Thời gian:** PPQ 480 (vị trí và độ dài part là f64 BE theo tick). Tempo đầu: f32 BE **giây/phách** ngay trong `MTempoTrackEvent` (0,5 = 120 BPM). Nhịp: `Numerator`/`Denominator` (bản ghi có tên).
* **Chưa có, chặn việc đọc nốt:** **nốt MIDI của Cubase 12–14 chưa có đặc tả kiểm chứng được** (cpr2rpp không đọc MIDI; ba mô tả của CubaseTools mâu thuẫn và dấu `adcn` của họ không có trong mẫu nào). Đổi tempo nhiều điểm, marker, màu track, automation theo thời gian cũng chưa có.
