---
doc: CLOSED-DAW-FORMATS.md
doc_title: "Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**"
section: "3.3 Cubase / Nuendo (`.cpr`)"
path: "3. Tóm tắt định dạng > 3.3 Cubase / Nuendo (`.cpr`)"
chunk: 3-3-cubase-nuendo-cpr.md
source_lines: 57-66
source_sha1: 73399ab951
ids: [WARN_CPR_NO_CHANNELS, WARN_CPR_NO_NOTES, WARN_CPR_TEMPO_CHANGES, WARN_CPR_TRACKS_TRUNCATED, WARN_TEMPO_FALLBACK]
---
### 3.3 Cubase / Nuendo (`.cpr`)

* **Vỏ RIFF big-endian:** `RIFF` (hoặc `RIF2`, chưa thấy trong mẫu) + cỡ + `NUND`, rồi các cặp chunk `ROOT` (tên thể hiện + tên lớp gốc: "Version"/`PAppVersion`, "Arrangement1"/`PArrangement`, "Metadata"…) và `ARCH` (kho đối tượng). Đã kiểm trên 8 tệp từ SX3 tới 14.0.30.
* **`ARCH`:** đồ thị đối tượng có **bảng lớp**: khai báo lớp mới bằng `FF FF FF FF`/`FF FF FF FE` + tên lớp; lần sau dùng tham chiếu `80 xx xx xx` (id khác nhau giữa các tệp). Vì vậy không tìm track bằng tên lớp được, cần engine có bảng lớp lúc đọc.
* **Bản ghi có tên** (mixer, cấu hình): u32 độ dài tên + tên + u16 kiểu (1 = i64, 4 = f64, 8 = chuỗi UTF-8 + BOM, 2 = container…). Tên kênh mixer, fader (`AnchorValue` = dB), pan (f32 LE trong blob panner) ổn định từ Cubase 4.5 tới 14.
* **Thời gian:** PPQ 480 (vị trí và độ dài part là f64 BE theo tick). Tempo đầu: f32 BE **giây/phách** ngay trong `MTempoTrackEvent` (0,5 = 120 BPM). Nhịp: `Numerator`/`Denominator` (bản ghi có tên).
* **Chưa có, chặn việc đọc nốt:** **nốt MIDI của Cubase 12–14 chưa có đặc tả kiểm chứng được** (cpr2rpp không đọc MIDI; ba mô tả của CubaseTools mâu thuẫn và dấu `adcn` của họ không có trong mẫu nào). Đổi tempo nhiều điểm, marker, màu track, automation theo thời gian cũng chưa có.
* **Trạng thái giai đoạn 1 (T-153, 2026-11-29, PARTIAL): `schemas/cubase.schema.json`.** Đọc: phiên bản (chuỗi "Cubase 14.0.30" sau neo `PAppVersion`), tên kênh mixer làm track (neo bản ghi `Name`/`String`; chuỗi kiểu cũ độ dài không NUL/BOM của Cubase 4.5 cũng đọc được; kênh lặp cùng tên bị gộp vì mỗi kênh thấy hai lần từ Cubase 9.5), tempo đầu (`MTempoTrackEvent`: u16 phiên bản, u32 cỡ, u32 "số điểm", f32 giây/phách; BPM = 60/spb làm tròn 0,001; ngoài 10–1000 BPM hoặc thiếu → `WARN_TEMPO_FALLBACK`), nhịp đầu (`Numerator`/`Denominator` sau `MSignatureTrackEvent`; thiếu hoặc vô lý → 4/4), fader (bản ghi `Volume` đầu tiên sau tên kênh, `AnchorValue` dB → gain `10^(dB/20)`, một điểm tick 0). Cảnh báo: `WARN_CPR_NO_NOTES` (luôn), `WARN_CPR_TEMPO_CHANGES` (số điểm > 1, chỉ lấy điểm đầu), `WARN_CPR_NO_CHANNELS`, `WARN_CPR_TRACKS_TRUNCATED` (≥ 2048 bản ghi kênh). Kết quả trên 5 dự án mẫu Steinberg (Cubase 4.5.2, 9.5.50, 11.0.41, 13.0.10, 14.0.30): đủ 6 kênh (Acid Bass, Solo Vocalist, FX 1-Reverb, Stereo In, Stereo Out, Hive), 120 BPM, 4/4, fader 0 dB. Trên 3 tệp SX của omeriko (chỉ xem): đọc ra tempo 120 nhưng không nhận ra kênh nào (`WARN_CPR_NO_CHANNELS`, phiên bản "unknown").
* **[VERIFY] còn lại:** (1) Stereo In/Out vẫn là track: bản ghi `Type` (i64) của hai kênh này là 7 và 8, còn kênh thường 3/4/6, nhưng chỉ thấy ở một dự án mẫu nên chưa dám lọc; (2) fader lấy bản ghi `Volume` đầu tiên trong đoạn từ tên kênh tới tên kênh kế (cách ~2,3 kB ở Cubase ≥ 9.5, ~130 byte ở 4.5), cả 5 mẫu đều 0 dB nên mức khác 0 chưa kiểm trên tệp thật (chỉ trên tệp tổng hợp); (3) pan tĩnh chưa đọc (chưa có mẫu pan khác giữa; đã ghi f32 LE trong blob panner); (4) u32 sau cỡ thân của tempo track = 1 ở mọi mẫu, nghĩa "số điểm" chưa kiểm; (5) 4.5 không có `Numerator` nên nhịp mặc định 4/4 không có cảnh báo riêng; (6) `RIF2`, Nuendo `.npr`, SX (SX2/SX3 không nhận ra kênh); (7) cỡ tệp: mỗi `find` nối tiếp tốn cỡ tệp nên ngân sách 5e7 tương ứng tệp ≲ 40 MB.
