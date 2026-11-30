---
doc: PARSER-SRS.md
doc_title: "SRS — Đặc tả yêu cầu: Thư viện parser DAW Visualizer"
section: "2. Định dạng hỗ trợ"
path: "2. Định dạng hỗ trợ"
chunk: 2-dinh-dang-ho-tro.md
source_lines: 12-27
source_sha1: a5a29019e0
ids: [D-80, OI-21, REQ-FMT-01, REQ-FMT-02, REQ-FMT-03, REQ-FMT-04, REQ-FMT-05, REQ-FMT-06, REQ-FMT-07, REQ-FMT-08, REQ-FMT-09, REQ-FMT-10, REQ-FMT-11, WARN_CPR_NO_NOTES, WARN_CPR_TEMPO_CHANGES, WARN_LOGIC_ALTERNATIVES, WARN_LOGIC_EVENT_UNKNOWN, WARN_LOGIC_NOTES_BEFORE_START, WARN_LOGIC_REGION_LOOP, WARN_LOGIC_TEMPO_LIMIT, WARN_LOGIC_VERSION_UNKNOWN, WARN_PTX_TEMPO_UNKNOWN, WARN_TEMPO_FALLBACK]
---
## 2. Định dạng hỗ trợ

| ID | Định dạng | Mô tả | Trạng thái |
|---|---|---|---|
| REQ-FMT-01 | `.als` | Ableton Live; XML thuần **hoặc** Gzip XML, nhận bằng magic bytes, không dựa đuôi | DONE (file thật Live 9 và 12) |
| REQ-FMT-02 | `.alp` | Ableton Live Pack định dạng thật `pl-a` (các `.als` gzip + manifest JSON + sample); vẫn nhận biến thể ZIP | DONE (file thật Live 9.1, 65 MB) |
| REQ-FMT-03 | `.rpp` | Reaper; MIDI nhúng, take, loop, pooled, tempo envelope, `.mid` ngoài | DONE cho MIDI nhúng/take/loop/pooled/SOFFS tính bằng giây (đã kiểm với test120bpm/test90bpm; 2 dự án thật Reaper 7.85, khớp oracle độc lập) và `.mid` ngoài (BigProject3 + Oboe_MIDI_001.mid, 3147 nốt khớp); VERIFY: IGNTEMPO=1 trong dự án thật; envelope shape 2–5 đã kiểm (bezier theo công thức schwa); HASDATA chỉ nhận QN (PPQ động, đã kiểm 480 và 960) |
| REQ-FMT-04 | `.dawproject` | ZIP + `project.xml` (+ `metadata.xml`) | PARTIAL (chỉ có ví dụ chính thức) |
| REQ-FMT-05 | `.mid`/`.midi` | Standard MIDI File 0/1/2 | DONE |
| REQ-FMT-06 | binary theo schema | JSON schema mô tả byte → AST (cho `.bwproject` khi có mẫu) | DONE (schema demo); `.bwproject` TODO |
| REQ-FMT-07 | `.bwproject` (không schema); `.flp` sai magic | Báo "chưa hỗ trợ"/sai nội dung kèm hướng dẫn (xuất `.dawproject`) | DONE |
| REQ-FMT-08 | `.flp` | FL Studio ≥ 12 (cả dạng ZIP): schema dựng sẵn `schemas/flp.schema.json`; track = kênh, nốt = nốt Pattern trên Playlist; tick @PPQ header → 960 | DONE (9 tệp thật: FL 12.3, 20.8, 21.2.1, 24.1.2, 25.2.3, 25.2.5, 26.1.6, 26.1.7, 26.1.99; kèm automation volume/pan của track; FL 22–23 và ranh giới 20.99 chưa có tệp thật **[VERIFY]**) |
| REQ-FMT-09 | `.logicx` (gói) / `ProjectData` | Logic Pro: schema dựng sẵn `schemas/logic.schema.json` trên engine nhị phân (D-80); nhận `ProjectData` theo magic `23 47 C0 AB` (không đuôi) hoặc ZIP chứa gói (`**/Alternatives/*/ProjectData`, bỏ `Project File Backups`, `Undo Data.nosync`; nhiều bản thay thế → `WARN_LOGIC_ALTERNATIVES`, lấy tên nhỏ nhất). Đọc: track (đối tượng kênh được vùng MIDI tham chiếu), nốt của vùng MIDI đặt trên timeline (vùng tên `*` bỏ), tempo, nhịp, marker. Cảnh báo: `WARN_LOGIC_VERSION_UNKNOWN`, `WARN_LOGIC_EVENT_UNKNOWN`, `WARN_LOGIC_REGION_LOOP`, `WARN_LOGIC_NOTES_BEFORE_START`, `WARN_LOGIC_TEMPO_LIMIT`. **Chưa làm:** fader/pan tĩnh (nối track ↔ dải kênh chưa chắc), vùng lặp (chỉ đặt một lần, có cảnh báo), cắt theo cửa sổ nội dung của vùng, tắt tiếng vùng/track, màu, kênh MIDI khác 0 [VERIFY], automation. Thiết kế: [CLOSED-DAW-FORMATS](../../parser/CLOSED-DAW-FORMATS.md) | PARTIAL (T-151, 2026-11-29) |
| REQ-FMT-10 | `.ptx` / `.ptf` | Pro Tools 7–12 little-endian: giải XOR khai báo, track MIDI, nốt; tempo chưa giải mã → tempo dự phòng có cảnh báo (D-80) | PARTIAL (T-152, 2026-11-29): `schemas/protools.schema.json` dựng sẵn; `.ptx` (PT10+, XOR kiểu 5, theo trang 4 KiB) và `.ptf` (PT7–9, kiểu 1, theo byte), chỉ little-endian (big-endian/`.pts` → lỗi có mã). Đọc: tên track MIDI và nốt (chunk `MdNLB` trong khối 0x2000, bản ghi 35 byte; region → chunk; placement 0x1058›0x1057›0x1056›0x104F; điểm đầu region trong chunk), PPQ 960000. Khớp từng nốt với đầu ra mong đợi của ptformat trên 2 tệp mẫu (PT12 29 nốt, PT8 240 nốt). **Chưa làm:** tempo và nhịp (không nguồn nào giải mã → `WARN_TEMPO_FALLBACK` + `WARN_PTX_TEMPO_UNKNOWN`), kênh MIDI, màu, mute, controller/bend, audio, marker, automation, region compound/lặp/cắt cuối, PT 2018 trở lên và `.pts` PT5–6 (chưa có mẫu) |
| REQ-FMT-11 | `.cpr` | Cubase/Nuendo giai đoạn 1: schema dựng sẵn `schemas/cubase.schema.json` (RIFF big-endian `NUND`, `find` tìm neo): phiên bản (`ast.sourceVersion`), tên kênh mixer làm track (bỏ kênh lặp cùng tên), tempo đầu (f32 giây/phách → BPM), nhịp đầu, fader tĩnh (`AnchorValue` dB → gain, một điểm tick 0); **không đọc nốt** (`WARN_CPR_NO_NOTES`, hướng dẫn xuất DAWproject/MIDI); PPQ 480 (D-80) | PARTIAL (T-153): chạy đúng trên 5 dự án mẫu Cubase 4.5/9.5/11/13/14 (6 kênh, 120 BPM, 4/4, 0 dB). **Chưa làm / [VERIFY]:** nốt MIDI (chờ tệp Cubase 12–14 có nốt, OI-21), pan tĩnh (chưa có mẫu pan ≠ giữa), nhiều điểm tempo (chỉ lấy điểm đầu, `WARN_CPR_TEMPO_CHANGES`; nghĩa u32 "số điểm" mới thấy bằng 1), marker, màu/mute, automation theo thời gian, `RIF2`, Nuendo `.npr`; Stereo In/Out vẫn là track (Type 7/8 chỉ thấy ở một dự án); fader lấy bản ghi `Volume` đầu tiên sau tên kênh (mẫu đều 0 dB) |
