---
doc: SPIKE-6-CHORD-KPI.md
doc_title: "Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo"
section: "5. Sửa thuật toán (`hud.ts`)"
path: "5. Sửa thuật toán (`hud.ts`)"
chunk: 5-sua-thuat-toan-hud-ts.md
source_lines: 53-60
source_sha1: 867f41a180
ids: []
---
## 5. Sửa thuật toán (`hud.ts`)

1. **Đảo 1 tam hợp trưởng.** tonal xếp mọi tên ở thế gốc trước tên gạch chéo, nên E-G-C ra `Em#5` trước `CM/E` (mọi `C/E`, `D/F#` đều sai). `chordName` nay lấy tên đầu tiên có tính chất thông dụng (`COMMON_TYPES`: tam hợp, hợp âm bảy, 6, sus, add9, 9/11/13 và các biến thể thường gặp); tên ở thế gốc vẫn đứng trước nên `C6` vẫn là `C6`; không có tên thông dụng thì giữ tên đầu của tonal như cũ.
2. **Shell không có quãng 5.** tonal không ra tên cho C-E-B, C-Eb-Bb. Khi không có tên nào, thử lại với `assumePerfectFifth` nhưng **chỉ nhận tên ở thế gốc**, để ba nốt rời như C-G-A không thành `Am7/C` (golden `paper-1x1` vẫn ra N.C. như cũ).
3. **Strike tính cả nốt đang ngân.** Tên của một lần dập tính trên nốt vừa dập cộng nốt còn ngân qua hết khung 30 ms (bass giữ dưới hợp âm dập lại, tay trái giữ). Nốt chồng legato ngắn hơn khung không tính. Quy tắc "nốt giai điệu đơn không cắt tên" vẫn xét trên nốt vừa dập.

Test cũ giữ nguyên và xanh (gồm golden `paper-1x1`, `Chord Strike`, `E7/G#`).
