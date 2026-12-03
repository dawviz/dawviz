---
doc: TECHNICAL-DESIGN.md
doc_title: "THIẾT KẾ KỸ THUẬT CHI TIẾT (TECHNICAL DESIGN) — DAW VISUALIZER"
section: "4. Dữ liệu dẫn xuất (derived) 🟢/⚪"
path: "4. Dữ liệu dẫn xuất (derived) 🟢/⚪"
chunk: 4-du-lieu-dan-xuat-derived.md
source_lines: 92-104
source_sha1: b926cb0bda
ids: [KPI-06, OI-05]
---
## 4. Dữ liệu dẫn xuất (derived) 🟢/⚪

| Dữ liệu | Tính khi nào | Dùng cho |
|---|---|---|
| `TimelineIndex` (nốt theo track sắp theo thời gian + `maxDur`) 🟢 | Khi nạp AST hoặc đổi track hiển thị | Piano Roll, Live Trigger, Keyboard |
| Lane đã lấy mẫu (bảng độ sáng theo bước 1/30 s) ⚪ | Khi đổi cấu hình độ sáng | Tối ưu nếu `sampleLane` mỗi khung quá chậm (hiện O(log n), có thể không cần) |
| `HudData.starts` 🟢 (T-69): mỗi track một `Float64Array` thời điểm bắt đầu nốt đã sắp (`buildHud`, hoặc `hudOf` dựng một lần rồi đệm theo `derived`) | Khi nạp AST hoặc đổi track hiển thị | Event Counter (`Played` = tìm nhị phân `starts ≤ t`, `Total` = độ dài mảng) |
| `HudData.bars` (`BarGrid`) 🟢 (T-69): ranh giới ô nhịp theo tick từ `tempoMap` (`timeSigNumerator/Denominator`), kèm giây | Khi nạp AST | Time & Bar Counter (tìm nhị phân tick → Bar, Beat, Sub, phần beat, phần bar) |
| `ChordTimeline` 🟢 (T-69, T-06) | Ở bước derived (`buildSceneHud` → `chordTimeline(hud, tracks, mode)`), bằng `@tonaljs/chord-detect` (OI-05); đệm theo (chế độ, nhóm track) trong `HudData.chords`. Sustained: quét sự kiện bật/tắt; Strike: gom nốt bắt đầu ≤ `STRIKE_WINDOW_SEC` (30 ms), tên tính trên nốt vừa dập cộng nốt còn ngân qua hết khung. `chordName`: ưu tiên tên có tính chất thông dụng (`COMMON_TYPES`, để `C/E` không thành `Em#5`); không ra tên thì thử `assumePerfectFifth`, chỉ nhận tên thế gốc (shell C-E-B → Cmaj7). **KPI-06 đo 2026-12-03** trên bộ mẫu tự tạo 56 đoạn: triad + seventh Sustained 99,4%, Strike 90,0%; quy tắc so khớp và số theo thể loại ở [SPIKE-6](../../spikes/SPIKE-6-CHORD-KPI.md); test `chord-kpi.test.ts`. **Một nguồn sự thật (2026-12-03):** widget Hợp âm, Vòng cao độ (tên/bậc ở giữa, sustained), chỗ giữ `{chord}`/`{degree}`/`{next_*}` chỉ đọc `chordSegAt(hud, tracks, t, mode)` trên bảng đã đệm (`buildSceneHud` dựng sẵn nhóm cho `PITCH_WHEEL` có `showChord`); bậc dùng `chordTonic` (giọng tại `seg.start + 0,25 s`), chung với widget Bậc hợp âm; test `chord-consistency.test.ts` | Widget hợp âm. Hiện chạy trên luồng chính khi nạp; chuyển vào Worker nếu đo thấy chậm |
| Đỉnh sóng audio (peaks) ⚪ | Khi nạp audio | Widget sóng âm |

Quy tắc: dữ liệu dẫn xuất là **hàm thuần** của AST + cấu hình, tính một lần ngoài vòng vẽ, có thể chuyển sang Export Worker bằng `postMessage` (transfer khi là `ArrayBuffer`).
