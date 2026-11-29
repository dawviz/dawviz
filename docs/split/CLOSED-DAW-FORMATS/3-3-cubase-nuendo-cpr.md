---
doc: CLOSED-DAW-FORMATS.md
doc_title: "Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**"
section: "3.3 Cubase / Nuendo (`.cpr`)"
path: "3. Tóm tắt định dạng > 3.3 Cubase / Nuendo (`.cpr`)"
chunk: 3-3-cubase-nuendo-cpr.md
source_lines: 57-64
source_sha1: 6424415b42
ids: []
---
### 3.3 Cubase / Nuendo (`.cpr`)

* **Vỏ RIFF big-endian:** `RIFF` (hoặc `RIF2`, chưa thấy trong mẫu) + cỡ + `NUND`, rồi các cặp chunk `ROOT` (tên thể hiện + tên lớp gốc: "Version"/`PAppVersion`, "Arrangement1"/`PArrangement`, "Metadata"…) và `ARCH` (kho đối tượng). Đã kiểm trên 8 tệp từ SX3 tới 14.0.30.
* **`ARCH`:** đồ thị đối tượng có **bảng lớp**: khai báo lớp mới bằng `FF FF FF FF`/`FF FF FF FE` + tên lớp; lần sau dùng tham chiếu `80 xx xx xx` (id khác nhau giữa các tệp). Vì vậy không tìm track bằng tên lớp được, cần engine có bảng lớp lúc đọc.
* **Bản ghi có tên** (mixer, cấu hình): u32 độ dài tên + tên + u16 kiểu (1 = i64, 4 = f64, 8 = chuỗi UTF-8 + BOM, 2 = container…). Tên kênh mixer, fader (`AnchorValue` = dB), pan (f32 LE trong blob panner) ổn định từ Cubase 4.5 tới 14.
* **Thời gian:** PPQ 480 (vị trí và độ dài part là f64 BE theo tick). Tempo đầu: f32 BE **giây/phách** ngay trong `MTempoTrackEvent` (0,5 = 120 BPM). Nhịp: `Numerator`/`Denominator` (bản ghi có tên).
* **Chưa có, chặn việc đọc nốt:** **nốt MIDI của Cubase 12–14 chưa có đặc tả kiểm chứng được** (cpr2rpp không đọc MIDI; ba mô tả của CubaseTools mâu thuẫn và dấu `adcn` của họ không có trong mẫu nào). Đổi tempo nhiều điểm, marker, màu track, automation theo thời gian cũng chưa có.
