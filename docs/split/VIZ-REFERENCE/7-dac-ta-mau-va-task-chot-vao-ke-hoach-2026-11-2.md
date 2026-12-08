---
doc: VIZ-REFERENCE.md
doc_title: "Tham khảo vizz.fm: mẫu visualizer 3D và cách đưa vào DawViz **[ĐỀ XUẤT, chưa chốt]**"
section: "7. Đặc tả mẫu và task (chốt vào kế hoạch 2026-11-29)"
path: "7. Đặc tả mẫu và task (chốt vào kế hoạch 2026-11-29)"
chunk: 7-dac-ta-mau-va-task-chot-vao-ke-hoach-2026-11-2.md
source_lines: 83-110
source_sha1: 039b36d8f1
ids: [AD-07, D-47, D-72, D-77, P-02, P-13]
---
## 7. Đặc tả mẫu và task (chốt vào kế hoạch 2026-11-29)

Mỗi mẫu dưới đây là widget hoặc lựa chọn mới của DawViz, đặt tên riêng (không dùng tên của vizz.fm), khung hình vẫn là hàm thuần của `t` (AD-07), mọi thuộc tính số/màu animate và gắn nhạc được như widget khác (T-99, T-137). Chi tiết thuộc tính chốt khi làm; bảng ghi ý chính để không phải khảo sát lại.

### 7.1. Mức A (2D, Canvas 2D hiện có)

| Task | Mẫu | Ý chính |
|---|---|---|
| **T-141** | **Phổ tần kiểu LED** (mở rộng `SPECTRUM`) | `segments` (số ô mỗi cột, 0 = liền như hiện nay), `segmentGap`, màu theo hàng ô (dải hai/ba màu dưới → trên), kiểu rơi của cột (đã có `peakGravity` cho đỉnh, thêm cho cột), giữ đỉnh dùng lại `peakCap` (T-130). Nguồn `AUDIO` (FFT, như nay) hoặc `NOTES`: mỗi cột một track hoặc một phím, độ cao theo velocity nốt đang vang với tấn công/nhả tính từ thời điểm nốt (VU theo track/phím). |
| **T-142** | **Hành lang phím** (`KEY_HALL`) | Cột theo phím đàn (dải cao độ như Piano Roll: Fit/Custom), độ cao = velocity × đường bao của nốt (tấn công/giữ/nhả, tất định theo thời điểm nốt); màu theo track/cao độ/cường độ (dải màu như T-129), màu đỉnh. `copiesY` soi gương trên/dưới; `copiesZ` + `depthScale` + `vanish` nhân bản lùi về điểm tụ (2D giả lập: thu nhỏ và mờ dần; bản chiếu thật dùng camera mức B, T-146); `wireframe` chỉ vẽ viền. |
| **T-143** | **Đường cong** (`CURVE`) | Đường cong tham số vẽ bằng `PolyPrim`: `equation` (bản đầu: hoa hồng, Lissajous, harmonograph, hypotrochoid, epitrochoid, xoắn ốc, con bướm, nút xuyến chiếu 2D), tham số `c1…c4`, `samples`, nét/tô/phát sáng/**cắt nét** dùng lại thuộc tính của Hình (T-134), nét đứt chạy theo `t`, `breathe` (biên độ theo độ to/phách). `source`: `FIXED` (tham số tay) hoặc `CHORD`: tỉ lệ tần số giữa nốt trầm và các nốt của hợp âm đang vang thành tần số a:b của Lissajous/harmonograph, số cánh hoa hồng = số nốt; đổi hợp âm thì nội suy vị trí điểm giữa đường cũ và mới trong `morphMs` (không nội suy tần số, để đường không rách). |
| **T-144** | **Lưới nốt: ma trận chấm** (mở rộng `NOTE_GRID`, D-77) | `arrange`: `GRID` (như nay) / `MIRROR` (đối xứng trái-phải hoặc bốn phía) / `RADIAL` (hàng thành vòng đồng tâm, cột thành góc) / `SPIRAL`; ô không áp dụng ẩn (D-72). |
| **T-145** | **Bảng âm thanh** | Phổ thời gian (spectrogram) có trục tần **theo phím** (hàng = nốt, khớp Piano Roll), dao động ký, vectorscope, đồng hồ LUFS (momentary/short-term/integrated). Cần phân tích âm thanh giữ mẫu L/R và K-weighting (`audioFeatures.ts`); bổ sung bảng phân tích P-02…P-13. |

### 7.2. Mức B (2.5D giả lập: Render Core tự chiếu 3D → 2D)

| Task | Gồm | Ý chính |
|---|---|---|
| **T-146** | **Camera và primitive 3D** | `camera` của widget: `yaw`, `pitch`, `roll`, `fov`, `distance`, quay/zoom theo chu kỳ (biểu thức hoặc keyframe, không trạng thái). Primitive mới `points3d`, `lines3d`, `meshgrid` (lưới đỉnh thưa) được chiếu bằng ma trận phối cảnh rồi sắp theo độ sâu, vẽ thành `rect`/`poly` hiện có; không có bộ đệm độ sâu, ánh sáng, đổ bóng. Ngân sách số đoạn/điểm mỗi khung đo ở T-27; vượt thì thưa bớt có cảnh báo. Cùng mô hình camera với D-47 (tấm phẳng 2.5D) để mức C chỉ đổi bộ vẽ. |
| **T-147** | **Bốn mẫu 3D đầu tiên** (sau T-146) | **Đường hầm nhịp** (`BEAT_TUNNEL`: mỗi vòng một phách/ô nhịp, số cạnh = số phách của nhịp, nốt là chấm trên vòng theo cao độ, tốc độ bay theo tempo, xoắn/nan hoa/vệt). **Vòng quãng tám** (`OCTAVE_RINGS`: mỗi vòng một quãng tám, góc = lớp cao độ như Vòng cao độ, nốt đang vang nhô lên). **Đường theo track** (`TRACK_WAVES`: mỗi track một đường lùi theo chiều sâu, độ cao = mật độ/velocity nốt). **Piano Roll phối cảnh** (lựa chọn của Piano Roll: mặt phẳng nốt nghiêng về điểm tụ, mỗi nốt một vệt sáng chảy về bàn phím; nối tiếp góc chảy T-59). |

### 7.3. Mức C (WebGL2 và backend 3D)

| Task | Gồm | Ý chính |
|---|---|---|
| **T-148** | **Lớp ghép WebGL2 + backend 3D** | Cần Spike riêng và quyết định thêm phụ thuộc (đề xuất three.js như vizz.fm, CUSTOMIZATION §12), ngưỡng so ảnh Preview ↔ Export. (1) Ghép GPU: bloom một lần cho cả khung, hoà trộn GPU, hiệu ứng hậu kỳ của T-36, phản hồi khung bằng K khung trước `t` (§5). (2) Mẫu dày: **Địa hình Piano Roll** (hàng = cao độ, cột = thời gian, nốt nhô thành khối, camera bay dọc bài), **Cầu nhô theo nốt** (vị trí trên cầu = cao độ × thời gian), nền shader theo đoạn (phase) và hợp âm. Primitive 3D của T-146 giữ nguyên, preset không phải viết lại. |

Thứ tự đề xuất: T-141 → T-144 → T-142 → T-143 → T-145 (mức A, độc lập với nhau) → T-146 → T-147 → T-148.
