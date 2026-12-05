---
doc: SPIKE-4-NOTATION.md
doc_title: "Spike 4: bản nhạc (notation) bằng VexFlow, phát sáng từng nốt, nét tay"
section: "S2: đạt tiêu chí (a); chất lượng đọc phụ thuộc cách thu nhạc"
path: "6. Kết quả > S2: đạt tiêu chí (a); chất lượng đọc phụ thuộc cách thu nhạc"
chunk: s2-dat-tieu-chi-a-chat-luong-doc-phu-thuoc-cach.md
source_lines: 85-104
source_sha1: 16eb332df7
ids: [WARN_NOTATION_KEY_GUESS, WARN_NOTATION_OFFGRID]
---
### S2: đạt tiêu chí (a); chất lượng đọc phụ thuộc cách thu nhạc

Thiết lập mặc định (móc kép, liên ba bật, ưu tiên đơn giản 1, 2 bè):

| Tệp | Nốt | Ô | Lỗi cấu trúc | Đúng lưới | Lệch TB / max | Phách liên ba | Lượng tử |
|---|---:|---:|---:|---:|---|---:|---:|
| `big roar.flp` | 1.168 | 128 | 0 | 100% | 0 / 0 ms | 0 | 7 ms |
| `fun song.flp` | 440 | 88 | 0 | 97,7% | 0,7 / 59 ms | 0 | 1 ms |
| `Oboe_MIDI_001.mid` | 1.696 | 83 | 0 | 94,6% | 1,6 / 63 ms | 73 | 7 ms |
| `Promise.flp` (12 track guitar/bass) | 6.885 | 99 | 0 | 66,8% | 10,1 / 108 ms | 32 | 13 ms |
| `BigProject4.rpp` (chơi lệch lưới) | 3.147 | 56 | 0 | 61,6% | 4,4 / 63 ms | 239 | 10 ms |
| MAESTRO Bach BWV 865 | 3.010 | 159 | 0 | 2,3% | 20,8 / 78 ms | 455 | 14 ms |
| MAESTRO Chopin Op. 9/2 | 1.498 | 111 | 0 | 2,0% | 22,9 / 78 ms | 206 | 6 ms |

* VexFlow dựng mọi ô ở chế độ `Voice.Mode.STRICT` không lỗi trên cả 7 tệp, sau ba sửa phát hiện nhờ spike: lặng cả ô ở nhịp khác 4/4 (dấu lặng tròn của VexFlow luôn tính 4 phách → đặt số tick bằng cả ô), nhóm liên ba có lặng ẩn (chỉ đổi tick, không vẽ ngoặc), cách viết nốt tự nhiên ngoài âm giai.
* Đọc ảnh: tệp DAW đúng lưới đọc tốt; `BigProject4` (lệch lưới) đúng cấu trúc nhưng rối (nhiều liên ba và dấu nối giả), đỡ hẳn khi chọn móc kép + tắt liên ba + ưu tiên đơn giản 3 (đúng lưới 59,8%, lệch TB 9,3 ms); nhiều track guitar dồn vào khuông piano thì rối (người dùng nên chọn track).
* **Nhạc chơi tự do (MAESTRO) không viết đúng nhịp được**: tệp có tempo cố định 120 BPM không liên quan tới phách thật, chỉ 2% nốt rơi vào lưới. Cần dò phách (beat tracking), ngoài phạm vi bản đầu → cảnh báo `WARN_NOTATION_OFFGRID` khi dưới 30% nốt đúng lưới (từ 50 nốt).
* Giọng (Krumhansl–Schmuckler, trọng số độ dài): Bach La thứ đúng; Chopin Mi giáng trưởng ra đúng 3 dấu giáng nhưng nhầm điệu thức (Đô thứ). Hoá biểu vẫn đúng nên bản nhạc không sai; có cảnh báo `WARN_NOTATION_KEY_GUESS` khi độ tin cậy < 0,05.
* Dựng cả bài trong ứng dụng (lượng tử + engrave): 49 ms (`fun song`) đến 287 ms (`BigProject4`, 25 trang). JSON layout 0,25–1,3 MB.
