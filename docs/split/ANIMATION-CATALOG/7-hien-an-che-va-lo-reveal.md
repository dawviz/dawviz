---
doc: ANIMATION-CATALOG.md
doc_title: "Danh mục hiệu ứng chuyển động và đường cong nội suy"
section: "7. Hiện/ẩn, che và lộ (reveal)"
path: "7. Hiện/ẩn, che và lộ (reveal)"
chunk: 7-hien-an-che-va-lo-reveal.md
source_lines: 125-139
source_sha1: 3741dc7b50
ids: [D-74, D-75]
---
## 7. Hiện/ẩn, che và lộ (reveal)

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Fade | Mờ dần hiện/ẩn | v1.0 | C2D |
| Blink / Flicker / Strobe | Nhấp nháy đều hoặc ngẫu nhiên tất định | v1.0 | C2D |
| Linear wipe | Lộ dần theo một hướng, có viền mềm | v1.0 | C2D |
| Radial / Clock wipe | Lộ theo cung tròn như kim đồng hồ | v1.0 | C2D |
| Iris / Circle reveal | Lộ từ tâm ra ngoài | v1.0 | C2D |
| Venetian blinds | Lộ theo dải song song | v1.1 | C2D |
| Mask animate | Mặt nạ hình học có keyframe, độ mềm viền (thiết kế: lớp Hình làm mặt nạ, [WIDGET-REVAMP §4.4](../../design/WIDGET-REVAMP.md), D-75; **đã làm 2026-12-06**, T-162: lớp mặt nạ animate như mọi lớp, `matte.feather` mềm viền bằng `ctx.filter = blur()`, có keyframe; Safari viền cứng) | v1.1 | C2D |
| Track matte (alpha/luma) | Lớp này làm mặt nạ cho lớp khác (thiết kế D-75, [WIDGET-REVAMP §4.4](../../design/WIDGET-REVAMP.md)) | v1.1 | C2D $ |
| Trim path / Draw-on | Nét vẽ tự hiện dần (vẽ chữ ký, đường viền); thiết kế: **Cắt nét** của lớp Hình ([WIDGET-REVAMP §4.1](../../design/WIDGET-REVAMP.md), D-74; **đã làm** từ T-134: `trim.start/end/offset` có keyframe/binding, kiểm lại ở T-162) | v1.1 | C2D |
| Dash offset | Nét đứt chạy dọc đường (**đã làm 2026-12-06**, T-162: `stroke.dashOffset` của lớp Hình → `lineDashOffset`) | v1.1 | C2D |
