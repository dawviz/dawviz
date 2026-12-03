---
doc: SPIKE-6-CHORD-KPI.md
doc_title: "Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo"
section: "1. Kết luận"
path: "1. Kết luận"
chunk: 1-ket-luan.md
source_lines: 5-11
source_sha1: 867f41a180
ids: [D-45, KPI-06, REQ-WIDGET-06]
---
## 1. Kết luận

* **Đạt KPI-06 ở cả hai chế độ** sau ba sửa nhỏ, tất định trong `hud.ts` (mục 5). Nhóm triad + seventh (320 hợp âm): **Sustained 99,4%** (318/320), **Strike 90,0%** (288/320). Trước khi sửa: 84,7% và 70,3%.
* Nhóm mở rộng (best-effort, 100 hợp âm): Sustained 94,0%, Strike 84,0% (trước: 44,0% và 36,0%).
* Toàn bộ chỗ sai còn lại của Strike ở nhóm KPI nằm ở năm đoạn **rải hợp âm (arpeggio)**: Strike chỉ đổi tên khi ≥ 2 lớp cao độ cùng dập trong 30 ms, còn rải thì mỗi lần chỉ một nốt. Đây là giới hạn theo thiết kế của Strike (SRS REQ-WIDGET-06), không sửa ở đây; dùng Sustained cho phần đệm rải.
* Đáp án là **do cấu tạo** (bộ mẫu tự sinh), chưa phải do nhạc công gán trên bài thật như BRD ghi `[PROVISIONAL]`. Bộ mẫu thật (D-45) vẫn có ích để kiểm thêm.
