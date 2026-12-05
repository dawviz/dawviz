---
doc: SPIKE-4-NOTATION.md
doc_title: "Spike 4: bản nhạc (notation) bằng VexFlow, phát sáng từng nốt, nét tay"
section: "S6: chế độ Cuộn trên bài dài (T-163, 2026-12-06)"
path: "6. Kết quả > S6: chế độ Cuộn trên bài dài (T-163, 2026-12-06)"
chunk: s6-che-do-cuon-tren-bai-dai-t-163-2026-12-06.md
source_lines: 116-137
source_sha1: 16eb332df7
ids: []
---
### S6: chế độ Cuộn trên bài dài (T-163, 2026-12-06)

Câu hỏi: `layoutMode: 'SCROLL'` (cả bài một hàng, T-133; Theo nốt / Đều) có chịu được bài dài không? Đo bằng `node --expose-gc scripts/notation/bench-scroll.mjs` (Node, mã chính thức `buildNotation` + `notationPrims`; `buildNotation` trong Worker là cùng mã nên cỡ byte y hệt, thời gian Worker lúc JIT lạnh chậm hơn chút). Ba cỡ bài: ngắn tự sinh 30 ô (60 s, 1.230 nốt), BigProject4 (3.147 nốt), tự sinh 270 ô (9 phút, 11.070 nốt, hai tay dày: móc kép tay phải, hợp âm móc đơn tay trái). 1920×1080, 600 khung rải đều cả bài. "Layout" là kích thước `structuredClone` (v8.serialize), tức byte `postMessage` Worker → luồng chính.

| Bài | Chế độ | Dựng (ms) | Trang | Phần tử | Layout (KB) | Heap (MB) | Khung trước: p50 / p95 / max (ms) | Khung sau: p50 / p95 / max (ms) |
|---|---|---|---|---|---|---|---|---|
| ngắn 60 s | PAGES | 124 | 8 | 3.683 | 443 | 3,5 | 0,03 / 0,09 / 0,85 | không đổi |
| ngắn 60 s | SCROLL Theo nốt | 97 | 1 | 3.593 | 422 | 1,2 | 0,08 / 0,13 / 0,63 | |
| ngắn 60 s | SCROLL Đều | 97 | 1 | 3.593 | 422 | 1,3 | 0,08 / 0,12 / 0,37 | |
| BigProject4 | PAGES | 317 | 25 | 16.408 | 1.866 | 21,5 | 0,04 / 0,09 / 0,43 | không đổi |
| BigProject4 | SCROLL Theo nốt | 299 | 1 | 16.009 | 1.788 | 4,9 | 0,33 / 0,38 / 0,76 | 0,05 / 0,07 / 1,37 |
| BigProject4 | SCROLL Đều | 307 | 1 | 16.009 | 1.788 | 5,0 | 0,34 / 0,41 / 0,74 | 0,04 / 0,06 / 0,37 |
| 9 phút dày | PAGES | 629 | 68 | 33.022 | 3.771 | 12,8 | 0,03 / 0,04 / 4,6 | không đổi |
| 9 phút dày | SCROLL Theo nốt | 590 | 1 | 32.212 | 3.615 | 10,0 | **1,02 / 1,19 / 1,89** | 0,04 / 0,06 / 1,06 |
| 9 phút dày | SCROLL Đều | 589 | 1 | 32.212 | 3.615 | 10,1 | **0,86 / 1,02 / 1,47** | 0,06 / 0,11 / 0,35 |

Kết luận:
- **Dựng**: tuyến tính theo số ô, 0,6 s cho 9 phút dày (dưới ngưỡng 1,5 s); Cuộn không chậm hơn Lật trang, layout và heap cũng không lớn hơn. Quantize + VexFlow chiếm gần hết; Đều chỉ thêm tính bề rộng ô.
- **Điểm nghẽn tìm thấy**: `notationPrims` ở chế độ Cuộn duyệt mọi phần tử của hàng duy nhất (O(n)) mỗi khung rồi mới lọc theo khung nhìn: 1 ms/khung ở 32.000 phần tử, tăng tuyến tính (bài 30 phút ~ 3 ms, sát ngưỡng 4 ms), trong khi Lật trang chỉ 0,03 ms vì trang nhỏ. Sửa: `visibleItemIndexes` (`packages/render-core/src/notation/widget.ts`) dựng một lần chỉ mục phần tử theo x đầu (phần tử rộng hơn 600 đơn vị như dây nối để riêng), mỗi khung tìm nhị phân; kết quả cùng tập, cùng thứ tự vẽ nên primitive giống hệt (số primitive trung bình mỗi khung không đổi; có test so với duyệt hết). Sau sửa: 0,04–0,06 ms/khung, độc lập với độ dài bài.
- **Không đổi**: cỡ postMessage (3,6 MB cho 9 phút dày, một lần mỗi lần dựng), bộ nhớ. Đổi tham số dựng (Giãn bản nhạc, Tốc độ cuộn, nốt, giọng…) dựng lại cả bài (~0,6 s ở 9 phút): chưa chia hàng thành đoạn vì chưa vượt ngưỡng.
- **Chưa đo**: thời gian vẽ Canvas trong trình duyệt và tốc độ xuất riêng cho Cuộn (số S3 ở trên là Lật trang; mỗi khung Cuộn vẽ ~120–220 primitive so với 460–630 của Lật trang nên không dự kiến chậm hơn). Máy đo không có Chrome cài sẵn; chạy lại `EXPORT=1 node scripts/notation/e2e.mjs` khi cần.
