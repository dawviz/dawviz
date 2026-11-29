---
doc: CLOSED-DAW-FORMATS.md
doc_title: "Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**"
section: "6. Kế hoạch"
path: "6. Kế hoạch"
chunk: 6-ke-hoach.md
source_lines: 96-105
source_sha1: 73399ab951
ids: [REQ-BIN-07, REQ-FMT-09, REQ-FMT-10, REQ-FMT-11, WARN_CPR_NO_NOTES]
---
## 6. Kế hoạch

| Task | Việc | Điều kiện xong |
|---|---|---|
| T-150 | Engine nhị phân: mục 5.1–5.6, test an toàn (tệp cụt, độ dài giả, quét không tiến) | node test; REQ-BIN-07 |
| T-151 | `schemas/logic.schema.json` (dựng sẵn): track, nốt (vùng thường + lặp), tempo, nhịp, marker, fader/pan tĩnh; nhận `ProjectData` hoặc ZIP chứa `.logicx` | test với tệp tổng hợp; thử tay trên mẫu MIT (không commit); REQ-FMT-09 |
| T-152 | `schemas/protools.schema.json` (dựng sẵn): `.ptx`/`.ptf` little-endian, track MIDI, nốt, tên; tempo dự phòng có cảnh báo | test với tệp tổng hợp (tự XOR); thử tay trên mẫu LGPL (không commit); REQ-FMT-10 |
| T-153 | `schemas/cubase.schema.json` giai đoạn 1: phiên bản, tên kênh, tempo đầu, nhịp đầu, fader/pan tĩnh, `WARN_CPR_NO_NOTES` kèm hướng dẫn xuất DAWproject/MIDI. Giai đoạn 2 (nốt) chờ tệp mẫu. **[Giai đoạn 1 XONG, PARTIAL, 2026-11-29: xem §3.3]** | REQ-FMT-11 |

**Cần từ người dùng** (để gỡ [VERIFY]): (a) vài dự án Logic thật, có vùng lặp và nhiều bản thay thế; (b) một phiên Pro Tools 2023+ có tempo khác 120 và đổi nhịp; (c) một dự án Cubase 12–14 nhỏ có vài nốt biết trước, kèm bản DAWproject và MIDI xuất từ cùng dự án để đối chiếu bằng `compareAST`.
