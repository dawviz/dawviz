---
doc: SRS.md
doc_title: "ĐẶC TẢ YÊU CẦU PHẦN MỀM (SOFTWARE REQUIREMENTS SPECIFICATION - SRS)"
section: "REQ-GRAPHICS-07: Kiểu dáng nốt tuỳ chỉnh và bàn phím"
path: "3. YÊU CẦU CHỨC NĂNG CHI TIẾT (FUNCTIONAL REQUIREMENTS) > 3.3. Đồ họa Canvas, hệ tọa độ & bắt dính (BR-02) > REQ-GRAPHICS-07: Kiểu dáng nốt tuỳ chỉnh và bàn phím"
chunk: req-graphics-07-kieu-dang-not-tuy-chinh-va-ban-p.md
source_lines: 482-502
source_sha1: 9428bcfec0
ids: [P-01, P-04, P-12, REQ-GRAPHICS-05, REQ-GRAPHICS-06, REQ-GRAPHICS-07, REQ-STORAGE-02, REQ-STORAGE-05, WARN_PRESET_FONT_MISSING]
---
#### REQ-GRAPHICS-07: Kiểu dáng nốt tuỳ chỉnh và bàn phím
* Kiểu nốt (`NoteStyle`) có hai tầng: **mặc định toàn cục** và **ghi đè theo track** (chỉ lưu trường khác mặc định). Mọi trường là dữ liệu thuần, tuần tự hoá được, lưu trong Preset và Project Pack (REQ-STORAGE-02).
* Trường tuỳ chỉnh: **chế độ màu** (`track`, `custom`, `pitch`, `velocity`) và màu tuỳ chọn; **màu theo trạng thái nốt** (xem dưới); **độ đục** (0 đến 1) và độ đục khi nốt chưa phát; **độ dày** nốt (0,1 đến 1,5 lần một hàng cao độ); **bo góc** (px, kẹp ở nửa chiều cao, rất lớn cho dạng viên thuốc); **phát sáng** (cường độ 0 đến 1, bán kính px, tuỳ chọn chỉ sáng khi đang phát); **viền** (độ dày, màu tự động hoặc chọn).
* **Màu theo trạng thái nốt (bổ sung T-69, 1.0):** ba trường màu tuỳ chọn `playedColor` (nốt đã phát: `end ≤ t`), `activeColor` (nốt đang phát: `start ≤ t < end`), `upcomingColor` (nốt sắp tới: `start > t`). Mỗi trường là màu hoặc `null`; **mặc định cả ba `null` = giữ hành vi cũ** (một màu theo chế độ màu, trạng thái chỉ đổi độ đục qua `opacity`/`inactiveOpacity`). Trường nào khác `null` thay màu của đúng trạng thái đó; trường `null` rơi về màu của chế độ màu như trước. Độ đục vẫn áp như cũ trên màu đã chọn. Preset và kiểu dựng sẵn cũ không có ba trường này phải ra cùng kết quả như trước T-69. Là một phần của `NoteStyle`, nên cũng có hai tầng toàn cục/theo track và nằm trong Preset. Giá trị mẫu của preset "Bản in": đã phát `#383838`, đang phát `#383838`, sắp tới `#C4C4C4`.
* Giá trị ngoài miền hợp lệ bị **kẹp** (không ném lỗi); màu sai định dạng quay về mặc định. Độ sáng theo automation (REQ-GRAPHICS-06) nhân thêm vào độ đục và cường độ phát sáng.
* Có **bộ kiểu dựng sẵn** (neon, thanh bo tròn, phẳng, chỉ viền) làm điểm xuất phát; người dùng chọn rồi chỉnh tiếp.
* **Bàn phím piano** (widget P-01) dùng chung trục cao độ với Piano Roll, phím đang phát lấy màu nốt. Bật/tắt được. Bản đầu gắn cạnh Piano Roll; tách thành widget độc lập khi có Scene (T-05).
* **Tuỳ chỉnh bàn phím (bổ sung v1.1 tài liệu, bản phát hành 1.0):**
  * **Phạm vi phím:** theo nội dung (mặc định), 88 / 76 / 61 / 49 / 37 / 25 phím, hoặc tuỳ chọn từ–đến (ví dụ C2–C6); luôn khớp trục cao độ với Piano Roll.
  * **Hướng:** theo hướng cuộn của Piano Roll (dọc bên trái khi nốt chạy ngang; nằm ngang ở dưới khi nốt rơi).
  * **Hình dạng:** màu phím trắng, phím đen, khe giữa phím, tỉ lệ dài phím đen (0,5–0,8), bo góc, kiểu phẳng hoặc có bóng nổi, viền.
  * **Phím đang nhấn:** màu theo track, theo nốt (cùng chế độ màu với nốt) hoặc một màu cố định; độ lún theo velocity; phát sáng; thời gian nhả dần (ms).
  * **Đánh dấu thang âm:** tô nhạt các phím thuộc giọng đang chọn hoặc giọng nhận diện được (P-04).
* **Tên nốt trên phím (note label, 1.0):**
  * **Hiện ở:** không; chỉ phím C; mọi phím trắng; mọi phím; chỉ phím đang nhấn.
  * **Cách ghi tên:** dùng thiết lập chung P-12 / REQ-I18N-08 (`C D E`, `Do Re Mi`, `H` thay `B`, `ハニホ`…); thăng/giáng hiển thị `♯`/`♭` hoặc `#`/`b`.
  * **Số quãng tám:** chọn quy ước Đô giữa (MIDI 60) là **C4** (mặc định, theo chuẩn khoa học) hay **C3** (kiểu Yamaha/Ableton) để khớp DAW người dùng; tuỳ chọn ẩn số.
  * **Kiểu chữ:** phông (gồm phông người dùng nạp, REQ-STORAGE-05), cỡ, màu, vị trí (đáy phím / giữa), xoay theo hướng bàn phím.
* **Đã làm (T-51, 2026-11-25):** `keyboard.shape` `FLAT`/`ROUNDED` (bo góc, khe giữa phím); phím nhấn theo màu nốt (`useTrackColor`) hoặc `pressedColor`; `keyboard.scale` `OFF`/`AUTO`/`MAJOR`/`MINOR` tô `scaleColor` với `scaleOpacity` (phím nốt chủ đậm ×1,8): AUTO = giọng nhận diện `keyAt` (cửa sổ 16 s), có `scene.tonic` thì giữ nốt chủ đó và chọn trưởng/thứ trùng nhiều lớp cao độ hơn với giọng nhận diện; MAJOR/MINOR dùng `scene.tonic` (chưa đặt thì nốt chủ nhận diện); `keyboard.labels` `NONE`/`C`/`WHITE`/`ALL`/`ACTIVE`, `labelOctave`, `labelColor`, `labelFont` (phông riêng cho tên nốt, 2026-11-30; rỗng = phông chữ mặc định, phông lạ → `WARN_PRESET_FONT_MISSING` và vẽ bằng phông mặc định); tên theo `scene.noteNaming` (hệ ghi tên, dấu hoá, quy ước C3/C4). Cỡ chữ theo chiều cao hàng phím, dưới 5 pt thì không vẽ. Phạm vi phím = dải cao độ của Piano Roll (Vừa nội dung / Tuỳ chọn). **Chưa làm:** nút chọn nhanh 88/76/61… phím, tỉ lệ dài phím đen, bóng nổi, viền, độ lún theo velocity, nhả dần, cỡ/vị trí nhãn riêng.
* Mọi kiểu dáng vẽ qua Render Core nên Preview và Export giống nhau (REQ-GRAPHICS-05). Phát sáng dùng `shadowBlur`; chi phí khi xuất độ phân giải cao cần đo (T-09).
