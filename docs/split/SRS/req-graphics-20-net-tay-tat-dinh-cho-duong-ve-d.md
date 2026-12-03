---
doc: SRS.md
doc_title: "ĐẶC TẢ YÊU CẦU PHẦN MỀM (SOFTWARE REQUIREMENTS SPECIFICATION - SRS)"
section: "REQ-GRAPHICS-20: Nét tay tất định cho đường vẽ (D-63; đã làm 2026-11-21 cho bản nhạc, 2026-12-03 cho Piano Roll, Hình, Phổ tần dạng đường, Khung ô)"
path: "3. YÊU CẦU CHỨC NĂNG CHI TIẾT (FUNCTIONAL REQUIREMENTS) > 3.4. Đặc tả 8 widget HUD (BR-02, BR-03, BR-04) > REQ-GRAPHICS-20: Nét tay tất định cho đường vẽ (D-63; đã làm 2026-11-21 cho bản nhạc, 2026-12-03 cho Piano Roll, Hình, Phổ tần dạng đường, Khung ô)"
chunk: req-graphics-20-net-tay-tat-dinh-cho-duong-ve-d.md
source_lines: 695-700
source_sha1: b5163810cb
ids: [D-63, REQ-GRAPHICS-20]
---
#### REQ-GRAPHICS-20: Nét tay tất định cho đường vẽ (D-63; đã làm 2026-11-21 cho bản nhạc, 2026-12-03 cho Piano Roll, Hình, Phổ tần dạng đường, Khung ô)
* Áp lên `PathPrim`: đường được dời đỉnh và điểm điều khiển, đoạn thẳng dài (≥ 4 khoảng dòng kẻ) thành đường cong lượn nhẹ vuông góc; glyph lệch, xoay, co nhỏ; nét dày hơn 15% và đầu tròn. Hai kiểu: *rung tĩnh* (`boilFps = 0`) và *boil* (đổi theo bước `floor(t·boilFps)`, 0–24).
* Nhiễu là hàm băm số nguyên của `(id phần tử, chỉ số đỉnh, bước, seed)`; **cấm** `Math.random`/`Date`. Cùng `t` và `seed` ra cùng ảnh ở Preview và Export.
* Cường độ 0–6 (0 = tắt, mặc định). Mức 3 vẫn đọc rõ ở 1080p (Spike 4, S4).
* Widget khác (T-94, `packages/render-core/src/rough.ts`): Piano Roll (khung nốt), Hình, Phổ tần kiểu Đường/Dao động ký, Khung ô (khung + nền) có ba trường tuỳ chọn `rough` (0–6), `boilFps` (0–24), `roughSeed`; vắng = tắt, bản cũ bỏ qua. Đường gấp khúc được chia bước ≤ 8 pt rồi dời theo nhiễu băm nội suy mượt theo quãng đường (ô 48 pt, biên độ 0,8 pt mỗi đơn vị), nên cạnh thẳng lượn nhẹ mà không răng cưa; hộp chữ nhật rung ở bước vẽ (sau khi xoay), tô và viền theo cùng đường.
