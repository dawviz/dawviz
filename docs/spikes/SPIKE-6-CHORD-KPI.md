# Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo

> Ngày 2026-12-03. Đóng phần đo của OI-05: KPI-06 (NFR-ACC-03, AT-08 phần số đo) cần "≥ 90% với hợp âm 3–4 âm (triad, seventh) trên bộ mẫu có đáp án; hợp âm mở rộng là best-effort". Engine: `chordTimeline(hud, tracks, mode)` ở `packages/render-core/src/hud.ts` (@tonaljs/chord-detect 4.9.3), xem [TECHNICAL-DESIGN §ChordTimeline](../design/TECHNICAL-DESIGN.md).

## 1. Kết luận

* **Đạt KPI-06 ở cả hai chế độ** sau ba sửa nhỏ, tất định trong `hud.ts` (mục 5). Nhóm triad + seventh (320 hợp âm): **Sustained 99,4%** (318/320), **Strike 90,0%** (288/320). Trước khi sửa: 84,7% và 70,3%.
* Nhóm mở rộng (best-effort, 100 hợp âm): Sustained 94,0%, Strike 84,0% (trước: 44,0% và 36,0%).
* Toàn bộ chỗ sai còn lại của Strike ở nhóm KPI nằm ở năm đoạn **rải hợp âm (arpeggio)**: Strike chỉ đổi tên khi ≥ 2 lớp cao độ cùng dập trong 30 ms, còn rải thì mỗi lần chỉ một nốt. Đây là giới hạn theo thiết kế của Strike (SRS REQ-WIDGET-06), không sửa ở đây; dùng Sustained cho phần đệm rải.
* Đáp án là **do cấu tạo** (bộ mẫu tự sinh), chưa phải do nhạc công gán trên bài thật như BRD ghi `[PROVISIONAL]`. Bộ mẫu thật (D-45) vẫn có ích để kiểm thêm.

## 2. Bộ mẫu

* **56 đoạn**: Pop 14, Lo-Fi 14, R&B 14, Jazz 14; **420 hợp âm** có đáp án: 96 triad, 224 seventh, 100 mở rộng. Tiến trình ≤ 4 hợp âm được lặp hai lần.
* Sinh tất định bằng PRNG mulberry32 với hạt giống cố định (không `Math.random`); sinh lại ra đúng từng byte. Mã: `packages/render-core/test/chordKpi/corpus.ts`. Đáp án mỗi hợp âm (`answers`: thời điểm, ký hiệu, gốc, bass, tính chất, nhóm) ghi ngay trong bộ mẫu.
* `node scripts/chord-kpi/run.mjs` ghi `test/fixtures/generated/chord-kpi/`: `corpus.json` (nốt + đáp án) và một tệp `.mid` mỗi đoạn (SMF dạng 1, PPQ 960; đáp án ghi thành marker để mở trong DAW đối chiếu; parser MIDI của repo đọc lại đủ số nốt). Thư mục này nằm trong `.gitignore` như các tệp sinh khác (`test/fixtures/README.md`): chỉ commit script.
* Kỹ thuật thế bấm, mỗi thể loại xoay vòng 7 kế hoạch: vị trí đóng (close), đảo 1/2/3 (đáp án thành gạch chéo), mở (gốc dưới một quãng tám), shell (gốc-3-7, lược quãng 5), rootless (lược gốc, track Bass chơi gốc), hợp âm gạch chéo có bass ngoài hợp âm (`F/G`, `Am/G`, `C/Bb`); kiểu đệm: giữ cả ô (block), dập theo phách (pulse), rải có pedal, charleston (jazz, có khoảng lặng); track Bass riêng; track giai điệu chồng lên (khoảng 30% nốt ở phách yếu là nốt lướt ngoài hợp âm); trống ở kênh 10 hoặc track tên "Drums"; lệch trễ 0–20 ms (các nốt của một lần dập lệch nhau ≤ 20 ms); velocity ±20 quanh mức gốc; chồng/nhả legato lệch ≤ 20/40 ms; hợp âm 9/11/13, 7b9, 7#9, maj7#11, 6, 6/9, add9, sus cho Lo-Fi, R&B, Jazz.
* **Đáp án do cấu tạo:** nốt Keys + Bass của mỗi hợp âm chỉ gồm nốt của chính hợp âm đó (được lược quãng 5 đúng, hoặc lược gốc khi Bass chơi gốc) và nốt thấp nhất là bass của đáp án; test kiểm điều này cho cả 420 hợp âm. Không đảo 1 các hợp âm có tên không duy nhất khi đảo: `m7` (Am7/C cùng nốt với C6), `m7b5` (Cm7b5/Eb = Ebm6), `mMaj7`.

## 3. Quy tắc so khớp

Mã: `packages/render-core/test/chordKpi/score.ts` (`chordMatches`). Tên engine được đọc thành (gốc, bass, tập nốt) theo bảng tập quãng của @tonaljs/chord-type 5.2.1; đáp án cũng vậy.

1. Gốc và bass so theo lớp cao độ (enharmonic: `C#m7` = `Dbm7`). Tên không có gạch chéo có bass là gốc.
2. Tính chất so theo **tập quãng**, không theo chữ: tên đồng nghĩa là một (`CM` = `C`, `Cmaj7` = `CM7`).
3. Gạch chéo so theo (gốc, bass, tập nốt ∪ bass): `Am/G` ≡ `Am7/G`, `F/G` ≡ `FMadd9/G`. Đảo phải ra đúng bass: `C/E` ≠ `C` và ngược lại.
4. Quãng 5 đúng được lược mà không đổi tên (`C7no5` ≡ `C7`). Không lược nốt nào khác.
5. Hợp âm đối xứng (`dim7`, `aug`) không có gốc duy nhất: chỉ so tập nốt và bass (`Cdim7/Eb` ≡ `Ebdim7`).

Không coi là đúng: gốc khác dù cùng tập nốt (`C6` ≠ `Am7/C`), thiếu hoặc thừa nốt căng (`Cadd9` ≠ `C`), không ra tên.

**Cách chấm.** Engine đọc mọi track của đoạn (kể cả giai điệu và trống, như widget đọc cả dự án). Một hợp âm của đáp án **đúng** khi tên engine tương đương trong ≥ 50% thời lượng của nó; số chính của KPI là tỉ lệ hợp âm đúng. Kèm theo tỉ lệ theo thời lượng (khắt khe hơn: tính cả độ trễ đổi tên, khoảng lặng của kiểu đệm ngắt và nốt lướt của giai điệu).

## 4. Kết quả (sau khi sửa)

Theo hợp âm (theo thời lượng trong ngoặc ở cột Tất cả):

| Chế độ | Nhóm | Tất cả | Pop | Lo-Fi | R&B | Jazz |
|---|---|---|---|---|---|---|
| Sustained | triad | 100,0% (96/96; 91,1%) | 100,0% (89) | 100,0% (2) | 100,0% (5) | — |
| Sustained | seventh | 99,1% (222/224; 87,8%) | 100,0% (9) | 100,0% (84) | 96,6% (58) | 100,0% (73) |
| Sustained | **KPI-06** | **99,4%** (318/320; 88,7%) | 100,0% (98) | 100,0% (86) | 96,8% (63) | 100,0% (73) |
| Sustained | mở rộng | 94,0% (94/100; 85,4%) | 100,0% (1) | 100,0% (25) | 89,5% (38) | 94,4% (36) |
| Strike | triad | 88,5% (85/96; 88,5%) | 87,6% (89) | 100,0% (2) | 100,0% (5) | — |
| Strike | seventh | 90,6% (203/224; 87,4%) | 66,7% (9) | 83,3% (84) | 93,1% (58) | 100,0% (73) |
| Strike | **KPI-06** | **90,0%** (288/320; 87,7%) | 85,7% (98) | 83,7% (86) | 93,7% (63) | 100,0% (73) |
| Strike | mở rộng | 84,0% (84/100; 81,0%) | 100,0% (1) | 92,0% (25) | 68,4% (38) | 94,4% (36) |

Trước khi sửa (cùng bộ mẫu): Sustained KPI 84,7% (theo thời lượng 76,0%), mở rộng 44,0%; Strike KPI 70,3% (72,3%), mở rộng 36,0%.

Hai chỗ sai còn lại của Sustained (R&B, nhịp 2 phách mỗi hợp âm) là do nốt lướt của giai điệu chiếm gần nửa thời lượng (đúng 48–49%).

## 5. Sửa thuật toán (`hud.ts`)

1. **Đảo 1 tam hợp trưởng.** tonal xếp mọi tên ở thế gốc trước tên gạch chéo, nên E-G-C ra `Em#5` trước `CM/E` (mọi `C/E`, `D/F#` đều sai). `chordName` nay lấy tên đầu tiên có tính chất thông dụng (`COMMON_TYPES`: tam hợp, hợp âm bảy, 6, sus, add9, 9/11/13 và các biến thể thường gặp); tên ở thế gốc vẫn đứng trước nên `C6` vẫn là `C6`; không có tên thông dụng thì giữ tên đầu của tonal như cũ.
2. **Shell không có quãng 5.** tonal không ra tên cho C-E-B, C-Eb-Bb. Khi không có tên nào, thử lại với `assumePerfectFifth` nhưng **chỉ nhận tên ở thế gốc**, để ba nốt rời như C-G-A không thành `Am7/C` (golden `paper-1x1` vẫn ra N.C. như cũ).
3. **Strike tính cả nốt đang ngân.** Tên của một lần dập tính trên nốt vừa dập cộng nốt còn ngân qua hết khung 30 ms (bass giữ dưới hợp âm dập lại, tay trái giữ). Nốt chồng legato ngắn hơn khung không tính. Quy tắc "nốt giai điệu đơn không cắt tên" vẫn xét trên nốt vừa dập.

Test cũ giữ nguyên và xanh (gồm golden `paper-1x1`, `Chord Strike`, `E7/G#`).

## 6. Giới hạn còn lại

* Strike không đổi tên với phần đệm rải (mục 1).
* Nốt lướt của giai điệu, khi đọc chung với track hợp âm, làm Sustained đổi tên trong lúc nốt đó vang (vd. `Cadd9`). Chọn đúng nhóm track cho widget sẽ tránh được.
* Bộ mẫu tổng hợp: không có pedal kéo dài thật, voicing do người chơi thật, bass đi (walking bass) hay bass nốt 5 (theo quy tắc 3, bass nốt 5 dưới hợp âm C là `C/G`). Ngưỡng 80 ms gộp đoạn ngắn (SOI-09) chưa chỉnh theo bộ mẫu này.

## 7. Cách chạy

```bash
node --test packages/render-core/test/chord-kpi.test.ts   # khẳng định KPI-06 ≥ 90% cả hai chế độ (nằm trong npm test)
node scripts/chord-kpi/run.mjs [--no-write] [--wrong]      # bảng theo thể loại, ghi bộ mẫu .mid + JSON, liệt kê chỗ sai
```
