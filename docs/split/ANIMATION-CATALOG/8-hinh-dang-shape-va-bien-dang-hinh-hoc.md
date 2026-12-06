---
doc: ANIMATION-CATALOG.md
doc_title: "Danh mục hiệu ứng chuyển động và đường cong nội suy"
section: "8. Hình dạng (shape) và biến dạng hình học"
path: "8. Hình dạng (shape) và biến dạng hình học"
chunk: 8-hinh-dang-shape-va-bien-dang-hinh-hoc.md
source_lines: 140-154
source_sha1: 2ac0546f50
ids: [AD-11, D-44]
---
## 8. Hình dạng (shape) và biến dạng hình học

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Morph cùng họ | AD-11 | v1.0 | C2D |
| Morph SVG tự do | Bản 1.2 (D-44) | sau | C2D $ |
| Round corners | Bo góc có keyframe (**đã làm 2026-12-06**, T-162: `corner` của Đa giác/Sao/Đường kín bo bằng cung trong khâu dựng đường, Cắt nét theo đường đã bo; Chữ nhật dùng `radius` như cũ) | v1.1 | C2D |
| Pucker & Bloat | Phình ra / hóp vào các cạnh | v1.1 | C2D |
| Twist | Xoắn hình quanh tâm | v1.1 | C2D |
| Zig-zag / Roughen | Cạnh răng cưa hoặc gồ ghề tất định | v1.1 | C2D |
| Wiggle path | Đỉnh dao động theo nhiễu | v1.1 | C2D |
| Offset path | Nở hoặc co viền | sau | C2D $ |
| Repeater | Nhân bản hình theo biến đổi tích luỹ (tia, vòng, xoắn) (**đã làm 2026-12-06**, T-162: `repeat: 'REPEATER'` + `repeater` của lớp Hình, quanh tâm bản gốc, tối đa 64 bản, mọi số có keyframe) | v1.1 | C2D |
| Squash & Stretch | Bẹp/giãn giữ thể tích khi nảy hoặc chạm | v1.0 | C2D |
