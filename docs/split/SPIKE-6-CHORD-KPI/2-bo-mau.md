---
doc: SPIKE-6-CHORD-KPI.md
doc_title: "Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo"
section: "2. Bộ mẫu"
path: "2. Bộ mẫu"
chunk: 2-bo-mau.md
source_lines: 12-19
source_sha1: 867f41a180
ids: []
---
## 2. Bộ mẫu

* **56 đoạn**: Pop 14, Lo-Fi 14, R&B 14, Jazz 14; **420 hợp âm** có đáp án: 96 triad, 224 seventh, 100 mở rộng. Tiến trình ≤ 4 hợp âm được lặp hai lần.
* Sinh tất định bằng PRNG mulberry32 với hạt giống cố định (không `Math.random`); sinh lại ra đúng từng byte. Mã: `packages/render-core/test/chordKpi/corpus.ts`. Đáp án mỗi hợp âm (`answers`: thời điểm, ký hiệu, gốc, bass, tính chất, nhóm) ghi ngay trong bộ mẫu.
* `node scripts/chord-kpi/run.mjs` ghi `test/fixtures/generated/chord-kpi/`: `corpus.json` (nốt + đáp án) và một tệp `.mid` mỗi đoạn (SMF dạng 1, PPQ 960; đáp án ghi thành marker để mở trong DAW đối chiếu; parser MIDI của repo đọc lại đủ số nốt). Thư mục này nằm trong `.gitignore` như các tệp sinh khác (`test/fixtures/README.md`): chỉ commit script.
* Kỹ thuật thế bấm, mỗi thể loại xoay vòng 7 kế hoạch: vị trí đóng (close), đảo 1/2/3 (đáp án thành gạch chéo), mở (gốc dưới một quãng tám), shell (gốc-3-7, lược quãng 5), rootless (lược gốc, track Bass chơi gốc), hợp âm gạch chéo có bass ngoài hợp âm (`F/G`, `Am/G`, `C/Bb`); kiểu đệm: giữ cả ô (block), dập theo phách (pulse), rải có pedal, charleston (jazz, có khoảng lặng); track Bass riêng; track giai điệu chồng lên (khoảng 30% nốt ở phách yếu là nốt lướt ngoài hợp âm); trống ở kênh 10 hoặc track tên "Drums"; lệch trễ 0–20 ms (các nốt của một lần dập lệch nhau ≤ 20 ms); velocity ±20 quanh mức gốc; chồng/nhả legato lệch ≤ 20/40 ms; hợp âm 9/11/13, 7b9, 7#9, maj7#11, 6, 6/9, add9, sus cho Lo-Fi, R&B, Jazz.
* **Đáp án do cấu tạo:** nốt Keys + Bass của mỗi hợp âm chỉ gồm nốt của chính hợp âm đó (được lược quãng 5 đúng, hoặc lược gốc khi Bass chơi gốc) và nốt thấp nhất là bass của đáp án; test kiểm điều này cho cả 420 hợp âm. Không đảo 1 các hợp âm có tên không duy nhất khi đảo: `m7` (Am7/C cùng nốt với C6), `m7b5` (Cm7b5/Eb = Ebm6), `mMaj7`.
