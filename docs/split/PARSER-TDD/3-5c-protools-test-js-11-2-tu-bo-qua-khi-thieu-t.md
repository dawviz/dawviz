---
doc: PARSER-TDD.md
doc_title: "TDD — Tài liệu kiểm thử: Thư viện parser DAW Visualizer"
section: "3.5c `protools.test.js` (11, 2 tự bỏ qua khi thiếu tệp thật) — REQ-FMT-10"
path: "3. Danh mục test (77 test, 8 file) > 3.5c `protools.test.js` (11, 2 tự bỏ qua khi thiếu tệp thật) — REQ-FMT-10"
chunk: 3-5c-protools-test-js-11-2-tu-bo-qua-khi-thieu-t.md
source_lines: 57-59
source_sha1: 315b1ea695
ids: [REQ-FMT-10, WARN_PTX_TEMPO_UNKNOWN]
---
### 3.5c `protools.test.js` (11, 2 tự bỏ qua khi thiếu tệp thật) — REQ-FMT-10
Pro Tools tổng hợp do test tự dựng (header 20 byte + XOR kiểu 5/kiểu 1 + khối `5A` + chunk `MdNLB`): ánh xạ region → chunk → placement (lặp, điểm đầu region ≠ 0, nốt bị cắt đầu), phiên bản PT12/PT8, tempo dự phòng + `WARN_PTX_TEMPO_UNKNOWN`, placement không nối được/âm, không có MIDI, big-endian, kiểu XOR lạ, thiếu khối đầu, tệp cụt, chunk khai khống, `.pts`, toàn byte `0x5A`; schema dựng sẵn khớp tệp JSON; tệp thật (ptformat PT12 + PT8 trong `test/fixtures/third-party/`) tự bỏ qua khi thiếu.
