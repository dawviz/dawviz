---
doc: REFERENCE-VIDEOS.md
doc_title: "Video tham chiếu: ý tưởng, mức tái hiện và lộ trình"
section: "Video 1 (Usagin_P): đã làm"
path: "Video 1 (Usagin_P): đã làm"
chunk: video-1-usagin-p-da-lam.md
source_lines: 26-35
source_sha1: 43d7a77ca7
ids: [D-51]
---
## Video 1 (Usagin_P): đã làm

Bố cục `paper-*` đã dựa trên kênh này (D-51, [UI-DIRECTION](../../design/UI-DIRECTION.md)). Lần này đối chiếu thêm và làm `paper-light`:

- Dòng đếm thứ hai là **Num played events: a/b (pct)** với a, b tính cả sự kiện bắt đầu và kết thúc nốt (b = 2 × số nốt): placeholder mới `{events}`, `{events_total}`, `{events_pct}`.
- Tiêu đề mảnh hơn (bản gốc dùng nét Light 300; **Space Grotesk 300 đã đóng gói** (T-109), chỉ nạp khi scene dùng chữ mảnh; mục Chữ có ô **Độ đậm** Mảnh/Thường/Đậm), chữ đếm xám nhạt hơn, vạch phát hồng mảnh (1 px), tên hợp âm không đậm.
- **Cách lật trang (đã xem lại ở 30 fps; đối chiếu 2026-12-01):** nốt không rơi mà nằm trên lưới cột cố định. Vùng nốt chia **hai nửa** (trái, phải), mỗi nửa 4 phách; cả trang = một ô nhịp 8 phách. Vạch phát hồng mảnh quét hết nửa trái rồi nửa phải; nửa trái vẫn giữ nốt đã phát (đậm #383838) trong lúc vạch phát ở nửa phải. Khi vạch phát về đầu nửa trái, nửa trái được thay bằng nốt mới và nửa phải mờ dần (nhoè) rồi trống. Ngay khi nốt vang, thanh của nó **tụt vài px (≈ 6 px trên ảnh 720) rồi hồi về trong ≈ nửa giây**. Nốt sắp tới chỉ hiện ngay trước vạch phát (≈ 0,1–0,3 s), từ xám rất nhạt đậm dần tới #383838 khi tới vạch.
- **Cách làm mới (0.15.0):** `paper-light-1x1` dùng Piano Roll chế độ **Trang** (`scrollMode: PAGE`, `pageUnit: BARS`, `pageBars: 1`, `revealAhead: 0.25`, vùng nốt rộng ≈ 916 pt cho khớp 407/480 chiều ngang video), `revealFade: true` (nốt sắp tới đậm dần `#E6E6E6` → `#383838`) và `noteStyle.base.bounceAmount: 6`, `bounceMs: 450` (nảy nhẹ).
- Còn lệch: chế độ Trang (một trang = cả hai nửa) với `revealAhead` ngắn đã cho đúng nhịp "nửa trái giữ nốt đã phát, nửa phải chạy sau"; chỉ khác chỗ lúc lật trang, nửa phải của trang cũ **tắt ngay** thay vì mờ dần (nhoè) như video. Đề xuất nếu cần: thêm `pageFade` (ms) cho nốt của trang trước, làm sau. Thanh nốt đang vang chưa tách hai phần (video: phần đã phát đậm, phần còn lại xám). Dòng nhật ký nốt của video hiện cả năm nốt gần nhất, ta hiện một dòng rồi `+N`; chưa có nhãn phiên bản nhỏ ở góc dưới. Bố cục phách của video là ô nhịp 8 phách; bài ở 4/4 sẽ có trang 4 phách, nên đặt `pageBars` theo bài.
