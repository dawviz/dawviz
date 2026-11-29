---
doc: CLOSED-DAW-FORMATS.md
doc_title: "Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**"
section: "3.2 Pro Tools (`.ptx` PT10+, `.ptf` PT7–9)"
path: "3. Tóm tắt định dạng > 3.2 Pro Tools (`.ptx` PT10+, `.ptf` PT7–9)"
chunk: 3-2-pro-tools-ptx-pt10-ptf-pt7-9.md
source_lines: 47-56
source_sha1: 73399ab951
ids: [WARN_PTX_NOTES_TRIMMED, WARN_PTX_TEMPO_UNKNOWN, WARN_TEMPO_FALLBACK]
---
### 3.2 Pro Tools (`.ptx` PT10+, `.ptf` PT7–9)

* **Header 20 byte rõ:** `03`, 16 ký tự '0'/'1', cờ endian ở 0x11 (0 = little), kiểu XOR ở 0x12 (`01` PT5–9, `05` PT10+), hạt giống ở 0x13.
* **Làm rối XOR từ byte 0x14:** tìm `i` sao cho `(i × M) & 0xFF = seed` (M = 53 với kiểu 01, M = 11 với kiểu 05; kiểu 05 lấy delta = `−i & 0xFF`), bảng khoá `key[k] = (k × delta) & 0xFF`; chỉ số khoá theo byte (`off & 0xFF`, kiểu 01) hoặc theo trang 4 KiB (`(off >> 12) & 0xFF`, kiểu 05).
* **Khối:** `5A` + block_type u16 (byte cao = 0) + block_size u32 (tính từ content type) + content type u16 + nội dung. Khối con **không có chỉ mục**: quét từng byte trong vùng cha tìm `5A` hợp lệ (heuristic; một số loại khối phải coi là phẳng).
* **MIDI:** trong khối 0x2000, mỗi chunk bắt đầu bằng chuỗi `MdNLB`; u32 số sự kiện ở +11; bản ghi cố định 35 byte: +0 vị trí u40 (trừ epoch `0xE8D4A51000`), +8 cao độ, +9 độ dài u40, +17 velocity. Đơn vị **960 000 tick/phách đen** → tick DawViz = tick PT / 1000, không cần tempo. Region → chunk theo u32 ngay sau khối region; đặt lên track: 0x1058 › 0x1057 (một mục một track MIDI) › 0x1056 › 0x104F (+4 chỉ số region, +9 vị trí u40). Tên track: 0x2519 › 0x251A (có cả audio, mỗi tên hai lần).
* **Đã kiểm trên byte thật** (mẫu LGPL của ptformat, PT8 và PT12): giải XOR, phiên bản, sample rate 48 000, danh sách nốt trùng từng dòng với đầu ra mong đợi.
* **Trạng thái (T-152, 2026-11-29): PARTIAL.** Đã làm `schemas/protools.schema.json`: nốt và tên track MIDI đọc đúng từng nốt trên hai tệp mẫu LGPL (PT12 và PT8). Điều quan sát thêm khi làm: chỉ số region trong placement tính từ 0; tên track lấy ngay từ khối 0x1057 (không cần khớp tên với 0x2519); giá trị đầu của bộ ba điểm trong region (5 byte, trừ epoch) là điểm bắt đầu của region trong toạ độ chunk (mẫu PT8 có chunk lưu ở +40 000 000 tick), nên vị trí nốt = vị trí placement + (vị trí nốt − điểm đầu region); nốt trước điểm đầu region bị bỏ kèm `WARN_PTX_NOTES_TRIMMED`; độ dài region trong bộ ba **không** dùng để cắt cuối (mẫu PT8: 2 region có độ dài khác đầu ra mong đợi của ptformat) [VERIFY]. Engine: thêm `transform.keyIndexOn` (một schema nhận cả XOR kiểu 1 theo byte và kiểu 5 theo trang). Tempo/nhịp vẫn dùng `WARN_TEMPO_FALLBACK` + `WARN_PTX_TEMPO_UNKNOWN`.
* **Chưa có:** **tempo và nhịp** (không nguồn nào; ứng viên khối 0x2028 chứa "Tempo" và f64 120,0, cần tệp có tempo khác 120), kênh MIDI, màu, region compound/lặp/cắt, PT 2018 trở lên, big-endian `.pts` PT5–6. Marker và automation (đơn vị sample) chỉ có một nguồn và cần tempo để đổi.
