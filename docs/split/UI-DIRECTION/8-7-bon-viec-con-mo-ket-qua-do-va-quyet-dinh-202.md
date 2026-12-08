---
doc: UI-DIRECTION.md
doc_title: "Định hướng hình ảnh: khung preview và giao diện web"
section: "8.7 Bốn việc còn mở: kết quả đo và quyết định (2026-12-01)"
path: "8. Thiết kế lại cho 1.1 (D-82) > 8.7 Bốn việc còn mở: kết quả đo và quyết định (2026-12-01)"
chunk: 8-7-bon-viec-con-mo-ket-qua-do-va-quyet-dinh-202.md
source_lines: 516-552
source_sha1: 24224c9020
ids: [D-84, D-86]
---
### 8.7 Bốn việc còn mở: kết quả đo và quyết định (2026-12-01)

**1. Phông mono và cỡ chữ (D-84).** Đo trên 1.433 nhãn tiếng Việt thật (chuỗi ≤ 40 ký tự trong `locales/vi.json`, nhóm `web.*`), so với Inter 12 px của bản 1.0. Chỉ **JetBrains Mono** và **IBM Plex Mono** có bộ glyph tiếng Việt trong gói `@fontsource`; Red Hat Mono, Sometype Mono, Fira Mono, Martian Mono thiếu nên bị loại (chữ có dấu rơi về phông dự phòng). Hai phông còn lại cùng bề rộng ký tự 0,6 em, nên chọn **JetBrains Mono** (OFL, tự host qua `@fontsource/jetbrains-mono` như Inter ở `apps/web`).

| Cấu hình | Nhãn p50 | p95 | dài nhất | nhãn > 160 px | nhãn > 240 px |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Inter 12 px (1.0) | 72 | 159 | 233 | 69 | 0 |
| Mono 12 px | 86 | 194 | 288 | 154 | 17 |
| Mono 11 px | 79 | 178 | 264 | 113 | 7 |
| **Mono 11 px, giãn chữ −0,02 em** | 77 | 172 | 255 | 98 | 6 |
| Mono 10,5 px | 76 | 170 | 252 | 98 | 3 |

Quyết định: nhãn, nút, tiêu đề dòng dùng **11 px, giãn chữ −0,02 em** (rộng hơn Inter 12 px khoảng 8 % ở p95); giá trị số (ngắn) và tiêu đề mục dùng 12 px. Cột nhãn của inspector rộng tối thiểu 144 px; nhãn dài hơn 160 px (khoảng 7 % số nhãn, hầu hết là câu giải thích, không phải nhãn ô) được cho xuống hai dòng theo thiết kế chứ không cắt. Cột 240 px của rail trái chứa được nhãn tới 36 ký tự trên một dòng. Số đo bề rộng là suy ra từ bề rộng ký tự cố định, chưa phải đo trên giao diện đã dựng: **phải kiểm lại bằng ảnh chụp ở T-160 (c)**, nhất là ô số có đơn vị và hàng track.

**2. Vẽ mã vạch (hiệu năng).** Thử trong Chromium (máy phát triển, GPU thật): gom nốt vào ô theo từng cột điểm ảnh một lần cho mỗi (dự án, bề rộng), rồi vẽ canvas 2D bằng một `Path2D` các hình chữ nhật 1 px.

| Dự án | Gom nốt | Vẽ mọi track | Phần đã phát mỗi khung |
| :--- | ---: | ---: | ---: |
| 4.342 nốt, 15 track | 0,6 ms | 1,1 ms | 0,002 ms |
| 50.000 nốt, 16 track | 1,4 ms | 1,3 ms | 0,001 ms |
| 500.000 nốt, 32 track | 7,9 ms | 2,5 ms | 0,001 ms |

Quyết định: **canvas 2D**, không dùng SVG hay DOM. Mã vạch tĩnh được gom và vẽ một lần khi mở dự án, đổi bề rộng hoặc đổi track hiện (có tính tới hàng ẩn); mỗi khung phát chỉ tô phần đã phát bằng một hình cắt (clip) lên lớp phủ, nên không thêm chi phí đáng kể. Mã vạch là hình trang trí có thông tin: đặt `aria-hidden`, số nốt vẫn có ở dạng chữ. Với `prefers-reduced-motion`, phần đã phát cập nhật nhưng không có chuyển động phụ. Số đo trên máy một, chưa đo máy yếu (T-27).

**3. Tương phản AA của bốn bảng màu nhấn.** Tính theo công thức WCAG 2.x. Chữ và điều khiển cần 4,5:1 trên nền; đồ hoạ không phải chữ (vạch chọn, mã vạch đã phát, keyframe) cần 3:1.

| Bảng màu | Tối (nền `#121212`) | Sáng (nền `#F2F2F0`) | Sáng trên khay `#E4E4E1` |
| :--- | :--- | :--- | :--- |
| Đỏ tín hiệu | `#FF3B30` 5,28 | `#CE261C` 4,78 (bản nháp `#D92B21` chỉ 4,34 nên **đã đổi**) | 4,21 |
| Cam studio | `#FF6A2B` 6,56 | `#BE3D04` 4,86 | 4,27 |
| Đồng | `#C9A467` 8,02 | `#85642E` 4,85 | 4,27 |
| Hồng riso | `#FF5CB8` 6,67 | `#BE2C7B` 4,88 | 4,30 |

Các cặp còn lại đều đạt: mực `#E0E0E0` 14,19 và chữ phụ `#9A9A9A` 6,66 trên nền tối; mực `#141414` 16,44, chữ phụ `#5E5E5E` 5,78 (5,09 trên khay) trên nền sáng; nguy hiểm `#FF8A80` 8,21 (tối) và `#951A12` 7,70 (sáng); viền ô nhập 60 % mực 5,43 (tối) và 4,49 (sáng, đạt 3:1 cho điều khiển); đường gióng `#008C9E` 4,00 trên trắng và 4,68 trên nền tối. Màu nhấn không đặt chữ trên khay (khay chỉ chứa khung video và lớp phủ), nên mức 4,21–4,30 trên khay chỉ cần đạt 3:1 cho vạch phát, đường viền và tay nắm. Đỏ tín hiệu và nguy hiểm vẫn phải phân biệt bằng biểu tượng cảnh báo (quy tắc Danger-Is-Not-Accent). T-160 (b) chạy lại phép kiểm bằng bộ kiểm tự động của T-48 trên token thật.

**4. Thanh phát nền trắng.** Đã vẽ đủ cho cả hai nền (ảnh `preview-light.webp`, `preview-dark.webp`): năm nút 32 px viền 1 px (về đầu, lùi một ô nhịp, phát, tiến một ô nhịp, lặp), nút Phát là nút duy nhất tô đặc (nền mực, biểu tượng màu nền), nút Lặp khi bật đảo nền và có chấm nhấn 4 px; vị trí nhạc `036.2.1` 24 px đậm và `1:35 / 2:34` 12 px; thanh tua mã vạch cao 56 px có đường sin mảnh chỉ khi đã nạp âm thanh (biên độ theo đỉnh của sóng âm, dời theo offset âm thanh; chưa có âm thanh thì không vẽ, D-86), đầu phát 2 px có mũi tên nhỏ, phần đã phát tô nhấn, nhãn đoạn bài có vạch 1 px. Viền nút dùng 60 % mực để đạt 3:1; vòng focus 2 px màu nhấn.
