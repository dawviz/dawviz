---
doc: ANIMATION-CATALOG.md
doc_title: "Danh mục hiệu ứng chuyển động và đường cong nội suy"
section: "13. Chữ (text)"
path: "13. Chữ (text)"
chunk: 13-chu-text.md
source_lines: 211-223
source_sha1: 2e1c7ae1d4
ids: [D-66]
---
## 13. Chữ (text)

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Typewriter | Hiện từng ký tự (**đã làm 2026-11-22**, T-35) | v1.0 | C2D |
| Text animator theo phạm vi | Áp hiệu ứng (vị trí, xoay, mờ, màu) cho ký tự/từ/dòng trong một **range selector** chạy theo thời gian (**đã làm 2026-11-22**, T-35; **xoay từng phần tử: 2026-11-30**, `fromRotate` của hiệu ứng Tuỳ chỉnh, áp cả chữ `rich` từ 2026-12-01 (`TextPrim.rotation` quay cả dòng quanh đầu dòng); áp cho widget chữ khác ngoài Ô chữ: chưa, các widget đó dàn chữ riêng và đã có hiệu ứng vào/ra cả widget) | v1.0 | C2D |
| Stagger theo ký tự/từ/dòng | Lệch thời gian theo thứ tự, ngẫu nhiên, từ giữa ra (có ở text animator T-35; **2026-12-06**, D-66: thêm keyframe/Theo nhạc/biểu thức riêng cho từng ký tự/từ/dòng qua khoá `el:char|word|line` kèm `stagger`) | v1.0 | C2D |
| Scramble / Decode | Ký tự đổi ngẫu nhiên rồi lộ chữ thật (**đã làm 2026-12-03**, T-35: hiệu ứng Xáo chữ của Ô chữ, bộ ký tự và nhịp đổi tuỳ chọn, tất định theo hạt giống) | v1.1 | C2D |
| Counter | Số đếm chạy (BPM, số nốt, thời gian) (**đã làm 2026-11-22**, T-35: Số đếm lên của Ô chữ) | v1.0 | C2D |
| Karaoke highlight | Tô màu theo từng chữ khớp thời gian lời (**đã làm 2026-12-03**, T-35: hiệu ứng Karaoke của Ô chữ, thời điểm theo khoảng hiển thị, theo lời hoặc theo marker; phần chưa tô mờ/đổi màu) | v1.1 | C2D |
| Text on path | Chữ chạy theo đường cong (**đã làm 2026-12-03**, T-35: Ô chữ theo vòng tròn, cung hoặc đường của lớp Hình; điểm bắt đầu, tốc độ chạy; cụm ký tự quay theo tiếp tuyến) | v1.1 | C2D |
| Kinetic typography | Tổ hợp các mục trên thành template sẵn | v1.1 | C2D |
