---
doc: SPIKE-6-CHORD-KPI.md
doc_title: "Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo"
section: "6. Giới hạn còn lại"
path: "6. Giới hạn còn lại"
chunk: 6-gioi-han-con-lai.md
source_lines: 61-66
source_sha1: 867f41a180
ids: [SOI-09]
---
## 6. Giới hạn còn lại

* Strike không đổi tên với phần đệm rải (mục 1).
* Nốt lướt của giai điệu, khi đọc chung với track hợp âm, làm Sustained đổi tên trong lúc nốt đó vang (vd. `Cadd9`). Chọn đúng nhóm track cho widget sẽ tránh được.
* Bộ mẫu tổng hợp: không có pedal kéo dài thật, voicing do người chơi thật, bass đi (walking bass) hay bass nốt 5 (theo quy tắc 3, bass nốt 5 dưới hợp âm C là `C/G`). Ngưỡng 80 ms gộp đoạn ngắn (SOI-09) chưa chỉnh theo bộ mẫu này.
