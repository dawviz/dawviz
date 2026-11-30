---
doc: PARSER-TDD.md
doc_title: "TDD — Tài liệu kiểm thử: Thư viện parser DAW Visualizer"
section: "3.5c `cubase.test.js` (16: 11 tổng hợp + 5 tệp thật tự bỏ qua khi thiếu) — REQ-FMT-11, REQ-BIN-08"
path: "3. Danh mục test (77 test, 8 file) > 3.5c `cubase.test.js` (16: 11 tổng hợp + 5 tệp thật tự bỏ qua khi thiếu) — REQ-FMT-11, REQ-BIN-08"
chunk: 3-5c-cubase-test-js-16-11-tong-hop-5-tep-that-tu.md
source_lines: 65-67
source_sha1: 13b689331e
ids: [REQ-BIN-08, REQ-FMT-11]
---
### 3.5c `cubase.test.js` (16: 11 tổng hợp + 5 tệp thật tự bỏ qua khi thiếu) — REQ-FMT-11, REQ-BIN-08
CPR tổng hợp do test dựng (RIFF/NUND, bản ghi có tên, tên kiểu mới có NUL+BOM và kiểu cũ Cubase 4.5): nhận dạng + schema dựng sẵn khớp tệp JSON, phiên bản/tên kênh/kênh lặp/tempo (130 BPM qua f32, nhiều điểm, thiếu, vô lý)/nhịp/fader dB → gain (−∞, NaN), không mượn `Volume` của kênh sau, không có kênh, ≥ 2048 bản ghi, tệp 8 MB, tệp cụt/sai dạng/độ dài tên giả, 300 lần đột biến có hạt giống, `allowEmpty`. Tệp thật (5 dự án mẫu Steinberg 4.5–14, `test/fixtures/third-party/cubase/`, không commit).
