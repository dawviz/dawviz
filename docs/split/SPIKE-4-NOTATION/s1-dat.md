---
doc: SPIKE-4-NOTATION.md
doc_title: "Spike 4: bản nhạc (notation) bằng VexFlow, phát sáng từng nốt, nét tay"
section: "S1: đạt"
path: "6. Kết quả > S1: đạt"
chunk: s1-dat.md
source_lines: 77-84
source_sha1: 16eb332df7
ids: []
---
### S1: đạt

* VexFlow 5.6.0 (MIT) chạy trong Node không DOM, không `FontFace`: chỉ cần `Element.setTextMeasurementCanvas` với canvas đo giả. VexFlow 5 vẽ glyph bằng `fillText` (phông SMuFL), nên `RecordingContext` đổi mỗi ký tự thành tham chiếu glyph, còn đường (dòng kẻ, thân, móc nối, dấu nối) giữ nguyên lệnh.
* Mọi phần tử gán được chủ: bọc `Element.drawWithStyle` để biết phần tử đang vẽ; dấu hoá, chấm, cờ, đầu nốt truy về `StaveNote` qua `getNote()`. Thân của nốt có móc nối do `Beam` vẽ nên thuộc phần tĩnh (đổi màu theo trang, không phóng to).
* So ảnh (bản mẫu 2 khuông, 2 ô, có liên ba, móc nối, dấu nối, hợp âm, dấu hoá, lặng, tempo): **IoU 0,986 (Chromium), 0,983 (Firefox), chỉ 20–23 điểm ảnh lệch mạnh**, đều ở chữ "=180" (khác hinting). Số đo bằng fontkit trong Node khớp số đo của trình duyệt.
* Phông có sẵn trong VexFlow 5.6: Bravura, Petaluma, Gonville, Academico (+ đậm), Petaluma Script (**không có** Leland như ghi ở kế hoạch). Giấy phép: Bravura, Petaluma, Petaluma Script, Academico là SIL OFL 1.1 của Steinberg (có Reserved Font Name); Gonville không giữ bản quyền.
* Kích thước: `vexflow/core` 0,5 MB (bản đủ phông 1,3 MB). Bảng glyph sinh sẵn (377 glyph, 5 phông) 300 KB mã nguồn. Worker Bản nhạc sau build 817 KB, chỉ tải khi có widget; bundle chính không chứa VexFlow.
