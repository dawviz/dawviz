# Danh mục hiệu ứng chuyển động và đường cong nội suy

> **[ĐÃ CHỐT ở tài liệu v1.1, 2026-11-12]** Phạm vi từng bản phát hành: BRD §4.4 (D-40); yêu cầu: SRS §3.8. Liệt kê các loại hiệu ứng (animation) và kiểu nội suy, đồ thị tốc độ mà các trình dựng hình và dựng video hiện đại thường có (After Effects, Premiere Pro, DaVinci Resolve/Fusion, Blender, Cinema 4D, Apple Motion, CapCut, Alight Motion, Cavalry, Rive/Lottie, CSS/Web Animations). Mục đích: làm "thực đơn" đầy đủ để chọn cái nào làm, vào lúc nào. Bổ sung cho [CUSTOMIZATION.md](CUSTOMIZATION.md) (mô hình dữ liệu, AD-08…AD-12) và [EXPRESSIONS.md](EXPRESSIONS.md) (biểu thức, AD-13). Task: T-32…T-36 trong [PROGRESS.md](../../PROGRESS.md).
>
> Bảng dưới mô tả **khái niệm chung** của ngành; tên gọi và chi tiết khác nhau giữa các phần mềm. Dự án không sao chép giao diện hay mã của phần mềm nào.

## 0. Cách đọc bảng

**Ưu tiên** (đã chốt, là phạm vi chính thức): `v1.0` = bản phát hành 1.0, `v1.1` = bản 1.1, `sau` = bản 1.2 trở đi.

**Điều chỉnh phạm vi 1.0 (D-81, 2026-12-01):** các mục cần mô hình đường dẫn/mặt nạ hình học hoặc chạy cả cảnh nhiều lần mỗi khung (Mask animate, Trim path, Dash offset, Round corners, Repeater, Grid/Radial clone, Echo/Ghost trail, Instancing có stagger) chuyển từ `v1.0` sang `v1.1`. Phần còn lại của T-34 làm theo bốn gói nhỏ: T-34a hoà trộn và màu (hiệu ứng lớp: bộ lọc, Flash, Vignette), T-34b chuyển động thủ tục và vật lý (Wiggle, Oscillate, Shake, Squash, Bounce, Spring, Overshoot, Anticipation, Stagger), T-34c camera 2D, T-34d lộ (wipe tuyến tính/xuyên tâm, Iris). Chế độ hoà trộn (§20) đã có từ T-134.

**Kỹ thuật:**

* `C2D`: làm được bằng Canvas 2D hiện có.
* `GL`: cần shader WebGL2 (biến dạng điểm ảnh, xử lý toàn khung); chờ Spike T-27.
* `$`: tốn tài nguyên, cần giới hạn hoặc chất lượng giảm khi xem trước.

Mọi hiệu ứng phải giữ **tất định** (AD-07): là hàm của `t`; ngẫu nhiên dùng PRNG có seed; hiệu ứng "nhớ quá khứ" (vệt, tiếng vọng) được tính bằng cách lấy mẫu lại các thời điểm trước `t`, không giữ trạng thái giữa các khung.

## 1. Kiểu nội suy keyframe (theo thời gian)

Quyết định giá trị thay đổi **thế nào** giữa hai keyframe.

| Kiểu | Mô tả | Ưu tiên |
|---|---|---|
| Hold / Constant / Step | Giữ nguyên giá trị rồi nhảy ở keyframe sau | v1.0 |
| Linear | Tốc độ đều | v1.0 |
| Bezier (tay cầm tự do) | Mỗi keyframe có tay cầm vào/ra chỉnh độc lập | v1.0 |
| Continuous / Aligned Bezier | Tay cầm vào và ra luôn thẳng hàng, đường cong mượt qua keyframe | v1.0 |
| Auto Bezier | Tự tính tay cầm cho mượt | v1.0 |
| Auto Clamped | Như Auto nhưng không vượt quá giá trị của hai keyframe lân cận (không overshoot) | v1.0 |
| Vector | Tay cầm chỉ thẳng về keyframe kề bên (góc nhọn có kiểm soát) | v1.1 |
| TCB (Kochanek–Bartels) | Ba tham số Tension, Continuity, Bias thay cho tay cầm | v1.1 |
| Catmull-Rom / Smooth | Đường cong mượt đi qua mọi keyframe, không cần tay cầm | v1.0 |
| Monotone cubic | Mượt mà không bao giờ vượt quá (hợp cho độ mờ, âm lượng) | v1.0 |
| Roving keyframe | Keyframe giữa tự trượt thời gian để **tốc độ không đổi** qua nhiều điểm | v1.1 |
| Separate dimensions | Tách `x`, `y` (và `z`) thành các đường cong riêng | v1.0 |

## 2. Thư viện easing đặt sẵn

| Nhóm | Thành phần | Ưu tiên |
|---|---|---|
| Easy Ease | Ease In, Ease Out, Ease In-Out với **influence** chỉnh được (mặc định khoảng 33%) | v1.0 |
| Đa thức Penner | `Sine`, `Quad`, `Cubic`, `Quart`, `Quint`, `Expo`, `Circ` × In/Out/InOut | v1.0 |
| "Động" Penner | `Back` (lấy đà/vượt quá, chỉnh **overshoot**), `Elastic` (chỉnh **amplitude**, **period**), `Bounce` (chỉnh số lần nảy, độ nảy) | v1.0 |
| Biến thể đảo | Out-In (nhanh–chậm–nhanh) cho mọi nhóm | v1.1 |
| CSS | `ease`, `ease-in`, `ease-out`, `ease-in-out`, `cubic-bezier(x1,y1,x2,y2)` | v1.0 |
| CSS `steps()` | `steps(n, jump-start / jump-end / jump-none / jump-both)` | v1.0 |
| CSS `linear()` | Đường gấp khúc nhiều điểm dừng (xấp xỉ mọi đường cong, kể cả spring) | v1.1 |
| Smoothstep | `smoothstep`, `smootherstep` | v1.0 |
| Spring vật lý | Theo `stiffness`, `damping`, `mass`, `velocity` ban đầu; hoặc kiểu thân thiện **duration + bounce** | v1.0 |
| Inertia / Decay | Giảm dần theo hàm mũ (ném rồi trôi chậm lại) | v1.1 |
| Anticipate | Lùi nhẹ trước khi đi (khác `Back` ở chỗ chỉ lấy đà đầu) | v1.1 |
| Exponential / Logarithmic | Hợp cho tần số, zoom, âm lượng (cảm nhận theo tỉ lệ) | v1.1 |
| Đường cong tự vẽ | Nhiều điểm điều khiển, nội suy monotone | v1.0 |
| Đường cong từ biểu thức | `ease = expr(x)` (AD-13) | v1.1 |

## 3. Đồ thị (Graph Editor)

| Tính năng | Mô tả | Ưu tiên |
|---|---|---|
| **Value graph** | Trục dọc là giá trị thuộc tính theo thời gian | v1.0 |
| **Speed graph** | Trục dọc là **tốc độ** (độ lớn đạo hàm); kéo đỉnh để dồn chuyển động; dễ chỉnh cảm giác nhanh/chậm | v1.0 |
| Velocity + influence bằng số | Nhập tốc độ vào/ra (đơn vị/giây) và influence (%) cho từng keyframe | v1.0 |
| Hiển thị gia tốc | Đường đạo hàm bậc hai (tham khảo, chỉ xem) | sau (**đã làm** 1.1) |
| Nhiều đường cong chồng nhau | Xem `x`, `y`, độ mờ, tỉ lệ cùng lúc; phân biệt bằng kiểu nét + nhãn (không tô màu, DESIGN.md) | v1.1 ✅ |
| Chuẩn hoá khung nhìn | Co mọi đường cong về 0–1 để so sánh | v1.1 ✅ |
| Bắt dính | Vào keyframe, nhịp nhạc, khung hình, giá trị tròn | v1.0 |
| Thao tác tay cầm | Flatten (làm phẳng), Align, Break (tách rời), đổi kiểu hàng loạt | v1.1 ✅ |
| Co giãn thời gian vùng chọn | Kéo dãn/thu một nhóm keyframe theo tỉ lệ | v1.1 ✅ |
| Sao chép/dán easing | Dán đường cong từ keyframe này sang keyframe khác | v1.0 |
| Thư viện easing | Lưu đường cong thành preset, kéo thả áp dụng | v1.0 |
| Đường cong "ma" | Hiện đường cong trước khi sửa để so sánh | v1.1 ✅ |
| Bake | Chuyển biểu thức, binding hoặc template thành keyframe thật để chỉnh tay | v1.1 ✅ (biểu thức, binding) |

**Đã làm (T-33, 2026-11-22):** mọi mục `v1.0` của bảng này: chế độ **Đồ thị** của panel Timeline (đồ thị giá trị và tốc độ, vận tốc/ảnh hưởng bằng số, bắt dính, sao chép/dán easing, thư viện easing). Dòng Vị trí đã hiện hai đường x/y, nhưng chồng nhiều thuộc tính tuỳ chọn vẫn là `v1.1`.

**Đã làm (T-33 bản 1.1, 2026-12-06):** mọi mục `v1.1` và đồ thị gia tốc (`GraphEditor.tsx`, logic `apps/web/src/lib/graphOps.ts`; không đổi lược đồ scene). Quy ước đã chọn: (1) **không có cờ "tách tay cầm" lưu trên keyframe**: tay cầm của keyframe *thẳng hàng* (vận tốc vào ≈ ra, sai số 2%) kéo theo tay kia; nút **Tách tay cầm** (trạng thái giao diện trong phiên) hoặc giữ Ctrl/⌘ khi kéo thì không (Alt vẫn là tắt bắt dính, Shift là khoá trục); Flatten/Align tách tay cầm đang dính keyframe ra ảnh hưởng 1/3. (2) Đổi kiểu hàng loạt = ô **Giữa các keyframe** (đều/giữ/cong mượt) cho mọi keyframe đang chọn; easing hàng loạt dùng Thư viện easing/Dán easing (đã áp cho nhiều keyframe). (3) Co giãn vùng chọn quanh mép đối diện, Ctrl/⌘ quanh vạch phát; keyframe mốc phách/tick/ô nhịp giữ loại mốc. (4) Bake: lấy mẫu `animationSampler` mỗi 1/30 s trên khoảng hiển thị của lớp (không có thì cả bài), rút gọn bằng `bakeKeys` của T-29 (Douglas–Peucker, ngưỡng 0,5% biên độ, quá 256 keyframe thì nới ngưỡng và báo). Chuyển động cấp widget (`motion`) không nằm trong `animate` nên không Bake ở đây. "Template" chưa có khái niệm tương ứng.

## 4. Nội suy không gian và kiểu giá trị

| Tính năng | Mô tả | Ưu tiên |
|---|---|---|
| Motion path | Vị trí đi theo đường cong Bezier vẽ trên khung hình | v1.0 |
| Tốc độ đều theo quãng đường | Tham số hoá theo độ dài cung, để easing áp lên quãng đường chứ không lên tham số đường cong | v1.0 |
| Auto-orient | Đối tượng tự xoay theo hướng di chuyển | v1.0 |
| Màu | Nội suy trong OKLab/OKLCH; tuỳ chọn sRGB; màu sắc (hue) đi đường ngắn hoặc dài | v1.0 |
| Góc | Đi đường ngắn nhất, hoặc theo số vòng chỉ định | v1.0 |
| Tỉ lệ (scale) | Nội suy nhân (logarit) để phóng to trông đều | v1.1 |
| Xoay 3D | Quaternion (slerp), tránh khoá trục | sau |
| Hình dạng | Morph cùng họ (AD-11) | v1.0 |

## 5. Ngoại suy, lặp và bộ biến đổi đường cong

| Tính năng | Mô tả | Ưu tiên |
|---|---|---|
| Extrapolate constant | Trước keyframe đầu và sau keyframe cuối giữ nguyên | v1.0 |
| Extrapolate linear | Tiếp tục theo độ dốc cuối | v1.1 |
| Loop: cycle | Lặp lại đoạn | v1.0 |
| Loop: ping-pong | Chạy tới rồi chạy lùi | v1.0 |
| Loop: offset / continue | Lặp và cộng dồn chênh lệch (ví dụ xoay mãi) | v1.0 |
| Lặp theo nhịp nhạc | Chu kỳ tính bằng beat/bar | v1.0 |
| Modifier: noise | Cộng nhiễu tất định (biên độ, tần số, seed) | v1.0 |
| Modifier: stepped | Lượng tử hoá thời gian (giật kiểu stop-motion) | v1.0 |
| Modifier: limits / clamp | Kẹp giá trị trong khoảng | v1.0 |
| Modifier: envelope | Đường bao nhân với đường cong | v1.1 |
| Modifier: generator | Hàm sóng sin/vuông/tam giác/răng cưa cộng hoặc nhân vào | v1.0 |

## 6. Hiệu ứng biến đổi cơ bản (transform)

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Move / Slide | Trượt vào/ra từ bốn hướng hoặc theo đường | v1.0 | C2D |
| Scale / Pop / Zoom | Phóng to, thu nhỏ; pop-in có overshoot | v1.0 | C2D |
| Rotate / Spin | Xoay quanh điểm neo | v1.0 | C2D |
| Anchor point | Đổi tâm xoay/co giãn, có keyframe | v1.0 | C2D |
| Skew / Shear | Xô nghiêng | v1.0 | C2D |
| Flip | Lật ngang/dọc | v1.0 | C2D |
| Tilt 3D / xoay X/Y/Z | Lớp hoặc cả cảnh xoay theo X/Y/Z trong phối cảnh (SRS REQ-GRAPHICS-15, D-47) | v1.1 | GL |
| Parenting | Phần tử con đi theo phần tử cha (**đã làm 2026-11-22**: `WidgetSpec.parent`, con theo phần thay đổi của cha, D-67) | v1.0 | C2D |
| Orbit / Spiral | Quay quanh một điểm, xoắn ốc | v1.0 | C2D |
| Follow / Lag | Đi theo đối tượng khác có trễ (bám đuôi) | v1.1 | C2D |

## 7. Hiện/ẩn, che và lộ (reveal)

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Fade | Mờ dần hiện/ẩn | v1.0 | C2D |
| Blink / Flicker / Strobe | Nhấp nháy đều hoặc ngẫu nhiên tất định | v1.0 | C2D |
| Linear wipe | Lộ dần theo một hướng, có viền mềm | v1.0 | C2D |
| Radial / Clock wipe | Lộ theo cung tròn như kim đồng hồ | v1.0 | C2D |
| Iris / Circle reveal | Lộ từ tâm ra ngoài | v1.0 | C2D |
| Venetian blinds | Lộ theo dải song song | v1.1 | C2D |
| Mask animate | Mặt nạ hình học có keyframe, độ mềm viền (thiết kế: lớp Hình làm mặt nạ, [WIDGET-REVAMP §4.4](WIDGET-REVAMP.md), D-75; **đã làm 2026-12-06**, T-162: lớp mặt nạ animate như mọi lớp, `matte.feather` mềm viền bằng `ctx.filter = blur()`, có keyframe; Safari viền cứng) | v1.1 | C2D |
| Track matte (alpha/luma) | Lớp này làm mặt nạ cho lớp khác (thiết kế D-75, [WIDGET-REVAMP §4.4](WIDGET-REVAMP.md)) | v1.1 | C2D $ |
| Trim path / Draw-on | Nét vẽ tự hiện dần (vẽ chữ ký, đường viền); thiết kế: **Cắt nét** của lớp Hình ([WIDGET-REVAMP §4.1](WIDGET-REVAMP.md), D-74; **đã làm** từ T-134: `trim.start/end/offset` có keyframe/binding, kiểm lại ở T-162) | v1.1 | C2D |
| Dash offset | Nét đứt chạy dọc đường (**đã làm 2026-12-06**, T-162: `stroke.dashOffset` của lớp Hình → `lineDashOffset`) | v1.1 | C2D |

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

## 9. Chuyển động "có vật lý" (cảm giác tự nhiên)

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Bounce | Rơi và nảy (easing Bounce hoặc công thức đóng) | v1.0 | C2D |
| Spring / Jiggle | Dao động tắt dần quanh đích | v1.0 | C2D |
| Overshoot / Settle | Vượt quá rồi trở về | v1.0 | C2D |
| Anticipation | Lấy đà trước khi chuyển động | v1.0 | C2D |
| Follow-through / Overlap | Phần phụ (đuôi, viền) trễ hơn phần chính | v1.1 | C2D |
| Pendulum | Đung đưa con lắc | v1.1 | C2D |
| Inertia | Trôi tiếp và chậm dần sau khi dừng lực | v1.1 | C2D |

## 10. Hiệu ứng thủ tục (procedural)

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Wiggle | Rung ngẫu nhiên tất định theo tần số và biên độ | v1.0 | C2D |
| Oscillate | Dao động sin/tam giác/vuông | v1.0 | C2D |
| Pulse / Breathe | Phình xẹp nhịp nhàng (gắn được với nhịp nhạc) | v1.0 | C2D |
| Shake | Rung lắc (camera hoặc đối tượng), tắt dần | v1.0 | C2D |
| Turbulence / Flow | Trôi theo trường nhiễu | v1.1 | C2D |
| Random seeded | Giá trị ngẫu nhiên cố định theo seed cho từng bản sao | v1.0 | C2D |
| Stagger / Offset | Nhiều đối tượng chạy cùng hiệu ứng, lệch nhau theo thứ tự, khoảng cách, ngẫu nhiên (**2026-12-06**, D-66: `stagger` của khoá phần tử `el:` — cột Phổ tần, track Piano Roll, ký tự/từ/dòng Ô chữ; thứ tự Theo số/Ngược/Từ giữa/Ngẫu nhiên theo hạt giống) | v1.0 | C2D |

## 11. Màu và ánh sáng

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Color shift / Tint | Đổi màu theo thời gian hoặc dữ liệu | v1.0 | C2D |
| Hue rotate | Xoay vòng màu | v1.0 | C2D (`filter`) |
| Gradient animate | Điểm dừng gradient, góc, vị trí có keyframe | v1.0 | C2D |
| Glow / Bloom pulse | Phát sáng đập theo nhịp. Riêng widget Bản nhạc đã có sẵn "Sáng cả bản nhạc" (T-96, Thở/Loé/Bật tắt theo phách, ô, giây); bản tổng quát cho mọi lớp làm ở T-34 | v1.0 | C2D $ |
| Brightness / Contrast / Saturation | Chỉnh toàn lớp | v1.0 | C2D (`filter`) |
| Flash | Loé sáng toàn màn ở thời điểm chỉ định | v1.0 | C2D |
| Light sweep / Shine | Vệt sáng lướt qua đối tượng | v1.1 | C2D |
| Light leak | Vệt sáng màu kiểu phim | sau | C2D |
| Color grading / LUT | Bảng màu toàn khung | sau | GL |
| Invert / Posterize / Duotone | Biến đổi màu kiểu đồ hoạ | v1.1 | GL |

## 12. Làm mờ, biến dạng điểm ảnh và phong cách hoá

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Gaussian blur | Mờ đều, có keyframe | v1.0 | C2D (`filter`) $ |
| Directional / Motion blur | Mờ theo hướng chuyển động | v1.1 | GL $ |
| Radial / Zoom blur | Mờ toả từ tâm | v1.1 | GL $ |
| Motion blur thật | Lấy mẫu nhiều thời điểm trong một khung (sub-frame), chỉ khi xuất | v1.1 | C2D $ |
| Pixelate / Mosaic | Vỡ điểm ảnh | v1.1 | GL |
| Glitch | Lệch kênh RGB, dịch khối, sọc quét; ngẫu nhiên có seed | v1.1 | GL |
| Chromatic aberration | Viền màu tách kênh | v1.1 | GL |
| Wave warp / Ripple | Sóng uốn ảnh | v1.1 | GL |
| Bulge / Pinch / Swirl | Phồng, chụm, xoáy cục bộ | sau | GL |
| Displacement map | Biến dạng theo ảnh xám | sau | GL |
| Kaleidoscope / Mirror | Vạn hoa, đối xứng | v1.1 | GL |
| Film grain / Noise | Hạt phim tất định | v1.1 | GL |
| Vignette | Tối góc | v1.0 | C2D |
| Scanlines / CRT | Hiệu ứng màn hình cũ | sau | GL |

## 13. Chữ (text)

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Typewriter | Hiện từng ký tự (**đã làm 2026-11-22**, T-35) | v1.0 | C2D |
| Text animator theo phạm vi | Áp hiệu ứng (vị trí, xoay, mờ, màu) cho ký tự/từ/dòng trong một **range selector** chạy theo thời gian (**đã làm 2026-11-22**, T-35; **xoay từng phần tử: 2026-11-30**, `fromRotate` của hiệu ứng Tuỳ chỉnh, áp cả chữ `rich` từ 2026-12-01 (`TextPrim.rotation` quay cả dòng quanh đầu dòng); áp cho widget chữ khác ngoài Ô chữ: chưa, các widget đó dàn chữ riêng và đã có hiệu ứng vào/ra cả widget) | v1.0 | C2D |
| Stagger theo ký tự/từ/dòng | Lệch thời gian theo thứ tự, ngẫu nhiên, từ giữa ra (có ở text animator T-35; **2026-12-06**, D-66: thêm keyframe/Theo nhạc/biểu thức riêng cho từng ký tự/từ/dòng qua khoá `el:char|word|line` kèm `stagger`) | v1.0 | C2D |
| Scramble / Decode | Ký tự đổi ngẫu nhiên rồi lộ chữ thật (**đã làm 2026-12-03**, T-35: hiệu ứng Xáo chữ của Ô chữ, bộ ký tự và nhịp đổi tuỳ chọn, tất định theo hạt giống) | v1.1 | C2D |
| Counter | Số đếm chạy (BPM, số nốt, thời gian) (**đã làm 2026-11-22**, T-35: Số đếm lên của Ô chữ) | v1.0 | C2D |
| Karaoke highlight | Tô màu theo từng chữ khớp thời gian lời (**đã làm 2026-12-03**, T-35: hiệu ứng Karaoke của Ô chữ, thời điểm theo khoảng hiển thị, theo lời hoặc theo marker; phần chưa tô mờ/đổi màu) | v1.1 | C2D |
| Text on path | Chữ chạy theo đường cong (**đã làm 2026-12-03**, T-35: Ô chữ theo vòng tròn, cung hoặc đường của lớp Hình; điểm bắt đầu, tốc độ chạy; cụm ký tự quay theo tiếp tuyến) | v1.1 | C2D |
| Kinetic typography | Tổ hợp các mục trên thành template sẵn | v1.1 | C2D |

## 14. Chuyển cảnh (giữa hai cảnh hoặc hai đoạn)

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Cut | Cắt thẳng | v1.0 | C2D |
| Crossfade / Dissolve | Hoà dần | v1.0 | C2D |
| Dip to color | Qua màu đen/trắng | v1.0 | C2D |
| Push / Slide | Cảnh mới đẩy cảnh cũ | v1.0 | C2D |
| Wipe / Iris / Clock | Như mục 7, áp cho cả cảnh | v1.0 | C2D |
| Zoom / Spin | Phóng hoặc xoay chuyển cảnh | v1.0 | C2D |
| Shape / Luma transition | Lộ cảnh mới theo hình hoặc ảnh xám | v1.1 | C2D $ |
| Flip / Cube 3D | Lật thẻ, xoay khối | sau | GL |
| Glitch / Blur transition | Chuyển cảnh qua glitch hoặc mờ | v1.1 | GL |

Chuyển cảnh gắn được vào **mốc nhạc**: đầu bar, marker của dự án, đổi tempo.

## 15. Camera

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Pan / Zoom / Rotate | Camera 2D có keyframe | v1.0 | C2D |
| Camera 3D | Phối cảnh hoặc trực giao, orbit, preset nghiêng chéo / isometric / đường băng (REQ-GRAPHICS-15) | v1.1 | GL |
| Camera shake | Rung camera tất định, gắn với nốt mạnh hoặc beat | v1.0 | C2D |
| Follow | Camera bám vạch phát hoặc một đối tượng | v1.1 | C2D |
| Parallax | Các lớp di chuyển với tốc độ khác nhau theo độ sâu | v1.1 | C2D |
| Ken Burns | Zoom + pan chậm trên ảnh nền | v1.0 | C2D |
| Depth of field | Mờ theo độ sâu lớp | sau | GL $ |

## 16. Nhân bản và vệt

| Hiệu ứng | Mô tả | Ưu tiên | Kỹ thuật |
|---|---|---|---|
| Grid / Array / Radial clone | Nhân bản theo lưới, hàng, vòng (**đã làm 2026-12-06**, T-164: `clone` của lớp, GRID/RADIAL/LINEAR quanh điểm neo, tối đa 64 bản, lớp precomp nhân cả comp, số có keyframe) | v1.1 | C2D |
| Echo / Ghost trail | Vẽ thêm các bản ở thời điểm `t − k·Δ` mờ dần (không giữ trạng thái) (**đã làm 2026-12-06**, T-164: `echo { count ≤ 16, interval, decay, front }`; trần 256 lần dựng thêm mỗi khung) | v1.1 | C2D $ |
| Motion trail | Vệt liền theo quỹ đạo | v1.1 | C2D |
| Instancing có stagger | Mỗi bản sao lệch thời gian, màu, seed (**đã làm 2026-12-06**, T-164: `clone.stagger { sec, order INDEX/REVERSE/CENTER/RANDOM, seed }`, bản k dựng ở `t − delay(k)`; màu/seed theo bản qua biểu thức `clone.index`, `clone.count`) | v1.1 | C2D |

## 17. Hạt (bổ sung cho CUSTOMIZATION §5)

| Tính năng | Ưu tiên | Kỹ thuật |
|---|---|---|
| Hình nguồn phát: điểm, đường, vòng, hình chữ nhật, theo nốt, theo chữ | v1.0 | C2D |
| Lực: trọng lực, cản, gió, nhiễu | v1.0 | C2D |
| Hút/đẩy về điểm (attractor/repeller) dạng đóng | v1.1 | C2D |
| Sub-emitter (hạt chết sinh hạt mới, ví dụ pháo hoa) | v1.1 | C2D $ |
| Vệt cho hạt | v1.1 | C2D $ |
| Hạt là ảnh hoặc sprite sheet | v1.0 | C2D |
| Hoà trộn cộng sáng | v1.0 | C2D |

### 17.1 Hạt kiểu Ember (tham chiếu LyricWulf, **đề xuất cho bản sau**, chưa làm)

Tham chiếu: Ember (Piano Visualizer của LyricWulf) cho chọn nhiều loại hạt ngoài lửa và nạp ảnh riêng làm hạt. Phần đã có ở T-89: nguồn phát **tại nốt chạm vạch phát** (`originX: NOTE`). **Ghi chú 2026-11-20:** hệ hạt hiện tại đã đủ sâu để chỉnh tay ra tia lửa/tàn lửa (công thức trong hướng dẫn `03-chinh-sua`, mục Hạt), nhưng người dùng chưa biết chỉnh thông số nào cho ra từng kiểu, nên **bộ preset dựng sẵn vẫn cần cho bản sau**. Phần dưới là đề xuất, gom theo độ khó:

| Đề xuất | Ghi chú kỹ thuật (giữ tính tất định) | Phụ thuộc |
|---|---|---|
| Bộ preset hạt dựng sẵn: Lửa/tàn lửa/tia lửa, Khói/sương, Tuyết/mưa/bong bóng, Bụi/bokeh/đốm sáng | chỉ là bộ giá trị `ParticleProps` (+ vài trường mới), áp bằng một cú bấm rồi vẫn chỉnh tay được; khói/sương/tuyết cần thêm hình hạt/ảnh mềm (các dòng dưới) mới đẹp, hạt tròn thuần chỉ gần đúng; công thức tia lửa trong hướng dẫn là điểm xuất phát | preset `particle` riêng (T-20) |
| Hình hạt: sao, tim, nốt nhạc, tam giác (ngoài tròn/vuông) | thêm giá trị `shape`; vẽ bằng path cố định, không ảnh | RectPrim → thêm loại primitive path |
| Hoà trộn cộng sáng (additive) | `globalCompositeOperation: 'lighter'` theo widget; xuất video cùng cách | primitive có `blend` |
| Lực cản, nhiễu tất định, xoay (spin) của hạt | cản: dạng đóng `v·e^(−k·age)`; nhiễu: băm theo (seed, nốt, k, ô thời gian) | — |
| Cỡ/độ đục theo đường cong thay vì tuyến tính | dùng bộ easing sẵn có (CUSTOMIZATION §3) | easing (T-17) |
| **Ảnh người dùng làm hạt** (PNG nền trong suốt; JPG với "đen = trong suốt") | nạp như tài nguyên phiên (REQ-STORAGE-05), tối đa cỡ ảnh, vẽ qua `drawImage` nên cần primitive ảnh; ảnh nằm trong Project Pack, không nằm trong preset | T-21 (SVG/sprite sheet), `ImageBitmap` sang Worker xuất |
| Nguồn phát khác: vạch phát liên tục theo nhịp, theo nốt đang giữ (`sustain`), khi nốt kết thúc (`exit`) | chọn `emitter` theo loại; nguồn "vạch phát" không cần nốt | — |

## 18. Riêng cho âm nhạc (điểm mạnh của DAW Visualizer)

| Hiệu ứng | Mô tả | Ưu tiên |
|---|---|---|
| Note hit flash / pop | Bật sáng hoặc nảy khi nốt chạm vạch phát | v1.0 |
| Velocity → kích thước, sáng, màu | Ánh xạ độ mạnh nốt | v1.0 |
| Pitch → màu hoặc vị trí | Ánh xạ cao độ | v1.0 |
| Beat pulse | Nền, khung, logo đập theo phách | v1.0 |
| Bar-start accent | Hiệu ứng ở đầu mỗi ô nhịp | v1.0 |
| Sidechain pump | Mọi thứ "nhún" theo kick (lấy từ nốt của track trống) | v1.0 |
| Chord color | Đổi bảng màu theo hợp âm nhận diện được (cần widget Chord, T-06) | v1.1 |
| Piano key press | Phím lún và sáng (đã có bàn phím) | v1.0 |
| Spectrum / Waveform | Cột phổ, sóng âm (cần audio, T-08; phổ tính trước để tất định) | v1.1 |
| Automation-driven | Bất kỳ automation nào (volume, pan, tham số plugin khi parser đọc được) điều khiển thuộc tính | v1.0 |
| Lyric sync | Chữ chạy theo lời (OI-11) | sau |

## 19. Thời gian (time controls)

| Tính năng | Mô tả | Ưu tiên |
|---|---|---|
| Delay / Offset | Lùi thời điểm bắt đầu của lớp hoặc hiệu ứng | v1.0 |
| Time stretch | Co giãn thời lượng một hiệu ứng | v1.0 |
| Speed ramp | Đường cong tốc độ phát của một lớp (nhanh–chậm), như "speed curve" trong trình dựng video | v1.1 |
| Time remap | Ánh xạ thời gian tuỳ ý bằng đường cong | v1.1 |
| Reverse | Chạy ngược | v1.0 |
| Freeze / Hold frame | Đứng hình một lớp | v1.0 |
| Posterize time | Giảm số khung của một lớp (kiểu stop-motion) | v1.0 |

Các điều khiển này chỉ đổi **thời gian cục bộ của hiệu ứng hoặc lớp**. Thời gian bài nhạc và đồng bộ âm thanh không đổi.

## 20. Hoà trộn và tổng hợp lớp

| Tính năng | Ưu tiên | Kỹ thuật |
|---|---|---|
| Blend mode: normal, add, screen, multiply, overlay, lighten, darken, difference, color dodge/burn, hue, saturation, color, luminosity | v1.0 | C2D (`globalCompositeOperation`) |
| Opacity lớp và nhóm | v1.0 | C2D |
| Lớp điều chỉnh (adjustment layer): hiệu ứng áp cho mọi lớp bên dưới | v1.1 | C2D $ / GL |
| Thứ tự hiệu ứng trong lớp (kéo thả sắp xếp) | v1.0 | C2D |
| Nhóm và lồng cảnh (precompose) | v1.1 | C2D |

## 21. Phạm vi đã chốt

* **v1.0** khoảng **70 mục** đánh dấu `v1.0` ở trên. Hầu hết là `C2D`, tái sử dụng chung một bộ máy: keyframe + easing (§1–5), transform/reveal (§6–7), hiệu ứng thủ tục (§10), text animator (§13), chuyển cảnh cơ bản (§14), camera 2D (§15) và hiệu ứng âm nhạc (§18).
* **v1.1:** thêm các mục `GL` sau khi Spike WebGL2 (T-27) chốt, cùng TCB, roving keyframe, speed ramp, time remap.
* Mỗi hiệu ứng đặt sẵn là **một preset** (`kind: "effect"`) dựng từ cùng một mô hình (keyframe, modifier, biểu thức). Không viết mã riêng cho từng hiệu ứng khi tránh được. Nhờ vậy cộng đồng tự tạo hiệu ứng mới mà không cần sửa ứng dụng.
