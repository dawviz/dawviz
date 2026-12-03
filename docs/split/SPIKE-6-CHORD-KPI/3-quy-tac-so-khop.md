---
doc: SPIKE-6-CHORD-KPI.md
doc_title: "Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo"
section: "3. Quy tắc so khớp"
path: "3. Quy tắc so khớp"
chunk: 3-quy-tac-so-khop.md
source_lines: 20-33
source_sha1: 867f41a180
ids: []
---
## 3. Quy tắc so khớp

Mã: `packages/render-core/test/chordKpi/score.ts` (`chordMatches`). Tên engine được đọc thành (gốc, bass, tập nốt) theo bảng tập quãng của @tonaljs/chord-type 5.2.1; đáp án cũng vậy.

1. Gốc và bass so theo lớp cao độ (enharmonic: `C#m7` = `Dbm7`). Tên không có gạch chéo có bass là gốc.
2. Tính chất so theo **tập quãng**, không theo chữ: tên đồng nghĩa là một (`CM` = `C`, `Cmaj7` = `CM7`).
3. Gạch chéo so theo (gốc, bass, tập nốt ∪ bass): `Am/G` ≡ `Am7/G`, `F/G` ≡ `FMadd9/G`. Đảo phải ra đúng bass: `C/E` ≠ `C` và ngược lại.
4. Quãng 5 đúng được lược mà không đổi tên (`C7no5` ≡ `C7`). Không lược nốt nào khác.
5. Hợp âm đối xứng (`dim7`, `aug`) không có gốc duy nhất: chỉ so tập nốt và bass (`Cdim7/Eb` ≡ `Ebdim7`).

Không coi là đúng: gốc khác dù cùng tập nốt (`C6` ≠ `Am7/C`), thiếu hoặc thừa nốt căng (`Cadd9` ≠ `C`), không ra tên.

**Cách chấm.** Engine đọc mọi track của đoạn (kể cả giai điệu và trống, như widget đọc cả dự án). Một hợp âm của đáp án **đúng** khi tên engine tương đương trong ≥ 50% thời lượng của nó; số chính của KPI là tỉ lệ hợp âm đúng. Kèm theo tỉ lệ theo thời lượng (khắt khe hơn: tính cả độ trễ đổi tên, khoảng lặng của kiểu đệm ngắt và nốt lướt của giai điệu).
