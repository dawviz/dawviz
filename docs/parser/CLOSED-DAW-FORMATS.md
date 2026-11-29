# Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**

> Khảo sát 2026-11-29 theo yêu cầu chủ dự án: hỗ trợ thêm Apple Logic Pro (`.logicx`), Avid Pro Tools (`.ptx`/`.ptf`) và Steinberg Cubase/Nuendo (`.cpr`). Ba định dạng đều **đóng** (không có đặc tả công khai): mọi điều dưới đây đến từ các dự án dịch ngược công khai, được đối chiếu lại trên byte của tệp mẫu. Liên quan: [PARSER-SRS §2, §3.9](PARSER-SRS.md), `schemas/README.md` (engine nhị phân), [SPIKE-3](../spikes/SPIKE-3-FLP.md) (cách đã làm với `.flp`), D-28, D-62, D-80.

## 1. Nguyên tắc (D-80)

1. **Chỉ đọc để hiểu, không chép mã.** DawViz dùng Apache-2.0. Các repo dưới đây chỉ được đọc để hiểu bố cục byte. Không dịch hay dán mã của chúng vào DawViz, kể cả repo MIT. Tài liệu và schema mô tả định dạng bằng lời của ta; hằng số và offset là sự kiện về định dạng nên ghi được.
2. **Đọc bằng schema JSON trên engine nhị phân** (D-28, như `.flp` ở D-62), không viết parser riêng trong `packages/*`. Phần engine còn thiếu thì thêm dưới dạng khai báo có giới hạn (mục 5). Không thêm phụ thuộc.
3. **Tệp mẫu của bên thứ ba không vào repo.** Mẫu MIT/LGPL chỉ dùng để thử trên máy. Test trong repo dùng tệp tổng hợp do test tự dựng, theo cách T-13b. Tệp thật do người dùng đóng góp chỉ vào `test/fixtures/third-party/` (gitignore), test tự bỏ qua khi thiếu.
4. **Không đoán ngầm.** Thứ chưa giải mã (tempo của Pro Tools, nốt của Cubase…) thì cảnh báo có mã và dùng `tempoOverride` hoặc `WARN_TEMPO_FALLBACK` sẵn có, không bịa giá trị.
5. **Đường thay thế luôn được nêu:** Cubase Pro/Artist từ 14.0.20 xuất được **DAWproject**, DawViz đã đọc định dạng này. Bản xuất đó không có tempo track và MIDI CC. Mọi DAW đều xuất được MIDI.
6. "Logic Pro", "Pro Tools", "Cubase", "Nuendo" là nhãn hiệu của chủ sở hữu tương ứng. DawViz không liên kết với Apple, Avid hay Steinberg.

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

## 3. Tóm tắt định dạng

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
* **Trạng thái giai đoạn 1 (T-153, 2026-11-29, PARTIAL): `schemas/cubase.schema.json`.** Đọc: phiên bản (chuỗi "Cubase 14.0.30" sau neo `PAppVersion`), tên kênh mixer làm track (neo bản ghi `Name`/`String`; chuỗi kiểu cũ độ dài không NUL/BOM của Cubase 4.5 cũng đọc được; kênh lặp cùng tên bị gộp vì mỗi kênh thấy hai lần từ Cubase 9.5), tempo đầu (`MTempoTrackEvent`: u16 phiên bản, u32 cỡ, u32 "số điểm", f32 giây/phách; BPM = 60/spb làm tròn 0,001; ngoài 10–1000 BPM hoặc thiếu → `WARN_TEMPO_FALLBACK`), nhịp đầu (`Numerator`/`Denominator` sau `MSignatureTrackEvent`; thiếu hoặc vô lý → 4/4), fader (bản ghi `Volume` đầu tiên sau tên kênh, `AnchorValue` dB → gain `10^(dB/20)`, một điểm tick 0). Cảnh báo: `WARN_CPR_NO_NOTES` (luôn), `WARN_CPR_TEMPO_CHANGES` (số điểm > 1, chỉ lấy điểm đầu), `WARN_CPR_NO_CHANNELS`, `WARN_CPR_TRACKS_TRUNCATED` (≥ 2048 bản ghi kênh). Kết quả trên 5 dự án mẫu Steinberg (Cubase 4.5.2, 9.5.50, 11.0.41, 13.0.10, 14.0.30): đủ 6 kênh (Acid Bass, Solo Vocalist, FX 1-Reverb, Stereo In, Stereo Out, Hive), 120 BPM, 4/4, fader 0 dB. Trên 3 tệp SX của omeriko (chỉ xem): đọc ra tempo 120 nhưng không nhận ra kênh nào (`WARN_CPR_NO_CHANNELS`, phiên bản "unknown").
* **[VERIFY] còn lại:** (1) Stereo In/Out vẫn là track: bản ghi `Type` (i64) của hai kênh này là 7 và 8, còn kênh thường 3/4/6, nhưng chỉ thấy ở một dự án mẫu nên chưa dám lọc; (2) fader lấy bản ghi `Volume` đầu tiên trong đoạn từ tên kênh tới tên kênh kế (cách ~2,3 kB ở Cubase ≥ 9.5, ~130 byte ở 4.5), cả 5 mẫu đều 0 dB nên mức khác 0 chưa kiểm trên tệp thật (chỉ trên tệp tổng hợp); (3) pan tĩnh chưa đọc (chưa có mẫu pan khác giữa; đã ghi f32 LE trong blob panner); (4) u32 sau cỡ thân của tempo track = 1 ở mọi mẫu, nghĩa "số điểm" chưa kiểm; (5) 4.5 không có `Numerator` nên nhịp mặc định 4/4 không có cảnh báo riêng; (6) `RIF2`, Nuendo `.npr`, SX (SX2/SX3 không nhận ra kênh); (7) cỡ tệp: mỗi `find` nối tiếp tốn cỡ tệp nên ngân sách 5e7 tương ứng tệp ≲ 40 MB.

## 4. Ánh xạ vào AST

| | Logic | Pro Tools | Cubase (giai đoạn 1) |
|---|---|---|---|
| Track | đối tượng kênh `ivnE` được một vùng MIDI tham chiếu | mục của 0x1057 (track MIDI), tên từ 0x251A | kênh mixer (tên), chưa có nốt |
| Nốt | `qSvE` của vùng, + vị trí đặt vùng | chunk `MdNLB` + vị trí placement | **không** (`WARN_CPR_NO_NOTES`) |
| PPQ | 960 | 960 000 (`ppq` của schema) | 480 |
| Tempo | điểm 0x60 (giữ tới điểm sau) | **không** → `WARN_TEMPO_FALLBACK` | tempo đầu (f32), đổi tempo chưa có |
| Nhịp | sự kiện 0x30 | không | Numerator/Denominator đầu |
| Marker | 0x12 + RTF | (sau, cần tempo) | (sau) |
| Âm lượng/pan | giá trị tĩnh (một điểm) | (sau) | giá trị tĩnh (một điểm) |
| Cảnh báo riêng | `WARN_LOGIC_ALTERNATIVES` (nhiều bản thay thế), `WARN_LOGIC_EVENT_UNKNOWN` | `WARN_PTX_TEMPO_UNKNOWN` | `WARN_CPR_NO_NOTES` |

## 5. Engine nhị phân: phần cần thêm (T-150)

**Đã làm 2026-11-29** mục 1–6 (cú pháp JSON cuối cùng ở `schemas/README.md`, mục "Mở rộng cho định dạng đóng"; test `test/binary-closed.test.js`). Khác đề xuất: `transform` cần mục `header` riêng (đọc trên byte gốc); `check` của `scan` dùng mảng `$peek` (≤ 16 byte) thay vì hàm đọc số; không khớp entry ZIP nào thì báo `ERR_UNSUPPORTED_FORMAT`. Mục 7 (bảng lớp) chưa làm. **Bổ sung T-153:** `find` trừ ngân sách theo số vị trí đã quét thật (trước đó trừ cả khoảng `[from, to)`, làm chuỗi `find` nối tiếp từng kết quả không dùng được trên tệp MB); thêm `ast.allowEmpty` (track không nốt, không `ERR_NO_NOTES`), xem REQ-BIN-08.

Mỗi mục là khai báo có giới hạn, không có mã tuỳ ý, giữ REQ-BIN-02/03:

1. **`transform: xorKeystream`** (Pro Tools): chạy một lần sau khi đọc header, tham số là biểu thức trên trường header (`from`, `delta`, `keyIndex: byte | page4k`). Đầu ra cùng cỡ đầu vào, ≤ `maxFileBytes`. Hàm trắng `modInv256(mul, seed)`.
2. **Mảng `scan`**: tại mỗi vị trí trong vùng, nếu khớp byte dẫn (`lead`) và biểu thức `check` trên phần peek đúng thì đọc phần tử, không thì tiến 1 byte. Mỗi lần thử hụt tính vào `maxBinaryNodes`; vùng con không vượt vùng cha.
3. **Hàm `find(hex, từ, đến)`**: trả vị trí đầu tiên trong vùng hoặc −1. Mỗi byte quét tính vào ngân sách phép tính; mẫu tìm là hằng ≤ 32 byte, không dùng regex.
4. **Kiểu `uint` n byte** (1–6, LE/BE; `bytes` có thể là biểu thức): luôn < 2^53.
5. **Nhận diện chỉ theo magic** (schema không khai đuôi tệp) và **chọn tệp trong ZIP/gói**: `container: { zip: "<mẫu đường dẫn>" , exclude: [...] }` dùng `readZipDirectory` sẵn có, chỉ giải nén một entry. Giao diện gom thư mục `.logicx` kéo vào thành ZIP ảo, hoặc cho kéo thẳng `ProjectData`.
6. **Hàm `rtfText(s)`** (tên marker Logic): lấy đoạn chữ cuối trước `}` của RTF Cocoa, ≤ 256 ký tự.
7. **Bảng lớp** (Cubase giai đoạn 2): kiểu `classRef` cấp id lúc đọc, tối đa 4096 lớp, tên ASCII ≤ 64; id sai thì lỗi rõ ràng, không đoán.

Thứ tự: 4, 5, 6 cho Logic; 1, 2, 3, 4 cho Pro Tools; 2, 3 cho Cubase giai đoạn 1. Mục 7 làm khi có tệp Cubase có nốt.

## 6. Kế hoạch

| Task | Việc | Điều kiện xong |
|---|---|---|
| T-150 | Engine nhị phân: mục 5.1–5.6, test an toàn (tệp cụt, độ dài giả, quét không tiến) | node test; REQ-BIN-07 |
| T-151 | `schemas/logic.schema.json` (dựng sẵn): track, nốt (vùng thường + lặp), tempo, nhịp, marker, fader/pan tĩnh; nhận `ProjectData` hoặc ZIP chứa `.logicx` | test với tệp tổng hợp; thử tay trên mẫu MIT (không commit); REQ-FMT-09 |
| T-152 | `schemas/protools.schema.json` (dựng sẵn): `.ptx`/`.ptf` little-endian, track MIDI, nốt, tên; tempo dự phòng có cảnh báo | test với tệp tổng hợp (tự XOR); thử tay trên mẫu LGPL (không commit); REQ-FMT-10 |
| T-153 | `schemas/cubase.schema.json` giai đoạn 1: phiên bản, tên kênh, tempo đầu, nhịp đầu, fader/pan tĩnh, `WARN_CPR_NO_NOTES` kèm hướng dẫn xuất DAWproject/MIDI. Giai đoạn 2 (nốt) chờ tệp mẫu. **[Giai đoạn 1 XONG, PARTIAL, 2026-11-29: xem §3.3]** | REQ-FMT-11 |

**Cần từ người dùng** (để gỡ [VERIFY]): (a) vài dự án Logic thật, có vùng lặp và nhiều bản thay thế; (b) một phiên Pro Tools 2023+ có tempo khác 120 và đổi nhịp; (c) một dự án Cubase 12–14 nhỏ có vài nốt biết trước, kèm bản DAWproject và MIDI xuất từ cùng dự án để đối chiếu bằng `compareAST`.
