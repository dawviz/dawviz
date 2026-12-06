---
doc: ANIMATION-CATALOG.md
doc_title: "Danh mục hiệu ứng chuyển động và đường cong nội suy"
section: "16. Nhân bản và vệt"
path: "16. Nhân bản và vệt"
chunk: 16-nhan-ban-va-vet.md
source_lines: 254-262
source_sha1: 3741dc7b50
ids: []
---
## 16. Nhân bản và vệt

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Grid / Array / Radial clone | Nhân bản theo lưới, hàng, vòng (**đã làm 2026-12-06**, T-164: `clone` của lớp, GRID/RADIAL/LINEAR quanh điểm neo, tối đa 64 bản, lớp precomp nhân cả comp, số có keyframe) | v1.1 | C2D |
| Echo / Ghost trail | Vẽ thêm các bản ở thời điểm `t − k·Δ` mờ dần (không giữ trạng thái) (**đã làm 2026-12-06**, T-164: `echo { count ≤ 16, interval, decay, front }`; trần 256 lần dựng thêm mỗi khung) | v1.1 | C2D $ |
| Motion trail | Vệt liền theo quỹ đạo | v1.1 | C2D |
| Instancing có stagger | Mỗi bản sao lệch thời gian, màu, seed (**đã làm 2026-12-06**, T-164: `clone.stagger { sec, order INDEX/REVERSE/CENTER/RANDOM, seed }`, bản k dựng ở `t − delay(k)`; màu/seed theo bản qua biểu thức `clone.index`, `clone.count`) | v1.1 | C2D |
