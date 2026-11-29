---
doc: CLOSED-DAW-FORMATS.md
doc_title: "Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**"
section: "4. Ánh xạ vào AST"
path: "4. Ánh xạ vào AST"
chunk: 4-anh-xa-vao-ast.md
source_lines: 63-75
source_sha1: 7558ff47a7
ids: [WARN_CPR_NO_NOTES, WARN_LOGIC_ALTERNATIVES, WARN_LOGIC_EVENT_UNKNOWN, WARN_PTX_TEMPO_UNKNOWN, WARN_TEMPO_FALLBACK]
---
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
