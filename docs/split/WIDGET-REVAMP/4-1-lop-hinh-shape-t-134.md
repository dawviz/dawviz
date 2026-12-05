---
doc: WIDGET-REVAMP.md
doc_title: "Tu sửa widget và mở rộng sáng tạo (đợt 2026-11-26)"
section: "4.1 Lớp Hình (`SHAPE`, T-134)"
path: "4. Sáng tạo tự do: Hình, Bút, Gắn nhạc nhanh (D-74) > 4.1 Lớp Hình (`SHAPE`, T-134)"
chunk: 4-1-lop-hinh-shape-t-134.md
source_lines: 94-117
source_sha1: 9e0a28e265
ids: [D-81]
---
### 4.1 Lớp Hình (`SHAPE`, T-134)

Widget mới, lược đồ scene **0.10.0** (thêm loại, preset cũ không đổi; 0.9.0 đã dùng cho Lưới nốt). **Đã làm 2026-11-28** đúng giao diện dưới đây, thêm `glowRadius` và phần lặp (`repeat` lưới/quanh tâm, `cols`, `rows`, `count`, `falloff`); `PATH` vẽ được từ preset, Bút/Cọ để tạo đường là T-135:

```ts
interface ShapeProps {
  kind: 'RECT' | 'ELLIPSE' | 'POLYGON' | 'STAR' | 'LINE' | 'PATH';
  // RECT: bo góc; POLYGON/STAR: số cạnh, tỉ lệ trong (STAR)
  radius: number; sides: number; innerRatio: number;
  // PATH: các đường do Bút/Cọ vẽ, toạ độ chuẩn hoá 0..1 trong khung widget (co giãn theo khung)
  paths: { d: number[] /* [x,y, inX,inY, outX,outY]… Bézier bậc ba */; closed: boolean }[];
  fill: { color: string; gradient: Gradient | null };          // màu rỗng = không tô
  stroke: { width: number; color: string; cap: 'butt' | 'round' | 'square'; join: 'miter' | 'round' | 'bevel'; dash: number[] }; // width 0 = không nét
  trim: { start: number; end: number; offset: number };       // 0..1, "Cắt nét" kiểu After Effects
  glow: number; glowColor: string;
}
```

- **Cắt nét (trim)** là trung tâm: `end` từ 0 tới 1 vẽ dần đường viền (thanh tiến độ, vòng tiến độ, nét chữ ký tự hiện). Chữ nhật có trim theo chiều dài là thanh tiến độ; elip có trim là vòng tiến độ.
- Mọi số và màu animate/bind được ngay (đường dẫn đi qua `animatablePaths` như mọi widget).
- Render Core thêm primitive `shape` (đường Bézier, tô, nét, nét đứt, cắt nét) vẽ bằng Canvas 2D `Path2D`; độ dài đường tính bằng chia nhỏ Bézier theo số đoạn cố định (tất định, giống `arcPts`).
- **Bổ sung 0.16.0 (D-81 phần A, T-162, 2026-12-06):** `corner` bo góc Đa giác/Sao/Đường kín (cung tròn trong `shapeContours`, tách khỏi `radius` của Chữ nhật để preset cũ vẽ y hệt), `stroke.dashOffset` (nét đứt chạy), `repeat: 'REPEATER'` + `repeater { copies, size, offsetX, offsetY, rotate, scale, opacityStart, opacityEnd }` (bản i = T^i, T = dời · xoay · co giãn quanh tâm bản gốc; bản gốc thu nhỏ theo `size` để có chỗ trong khung; tối đa 64 bản). Khác bản thiết kế: hình vẫn vẽ bằng `PolyPrim` (đường gấp khúc chia đều, tất định) thay vì primitive `shape`/`Path2D`.
- Widget **Thanh tiến độ** hiện có giữ nguyên; trong menu Thêm, mục "Thanh tiến độ" có thêm biến thể "dựng bằng Hình" để người dùng thấy cách tự làm.
