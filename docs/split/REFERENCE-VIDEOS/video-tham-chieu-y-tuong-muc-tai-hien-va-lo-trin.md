---
doc: REFERENCE-VIDEOS.md
doc_title: "Video tham chiếu: ý tưởng, mức tái hiện và lộ trình"
section: "Video tham chiếu: ý tưởng, mức tái hiện và lộ trình (mở đầu)"
path: "Video tham chiếu: ý tưởng, mức tái hiện và lộ trình (mở đầu)"
chunk: video-tham-chieu-y-tuong-muc-tai-hien-va-lo-trin.md
source_lines: 1-12
source_sha1: d375d3b5b7
ids: []
---
# Video tham chiếu: ý tưởng, mức tái hiện và lộ trình

> Năm video YouTube làm **nguồn ý tưởng** cho preset và widget. Ta không có bản quyền các video đó: video và khung hình chỉ nằm ở `references/` trên máy từng người (bị `.gitignore`, tạo lại bằng `bash scripts/references/fetch.sh`, xem `references/README.md`). Repo chỉ lấy **ngôn ngữ trình bày** (bố cục, cách dùng màu, kiểu chuyển động), không dùng tên bài, tên kênh, logo, hình nền hay âm nhạc của họ trong preset, mã hay tài liệu ngoài mục ghi công (`CREDITS.md`).

| # | Video | Kênh (ghi công) | Tệp tham chiếu | Preset | Mức tái hiện |
|---|---|---|---|---|---|
| 1 | Bản nhạc nền trắng, thanh nốt ngang | Usagin_P | `references/frames/01-usagin-last-dice/` | ``paper-light-1x1.json`` (và `paper-*` có sẵn) | Gần khớp |
| 2 | Khuông nhạc phát sáng trên nền ảnh tối, hạt, visualizer dọc | tn-shi | `references/frames/02-tn-shi-synthesis/` | ``dark-score-16x9.json`` | Khá khớp (thiếu ảnh nền và dữ liệu phase của người dùng) |
| 3 | Bảng điều khiển phân tích nhạc nền hồng nhạt | Emocute | `references/frames/03-emocute-kawaii-bass/` | `analysis-dashboard-16x9.json` | Khá khớp (còn thiếu stems và vectorscope; loudness một phần) |
| 4 | Khung dọc có parallax, nghiêng, đường vector | Silentroom | `references/frames/04-silentroom-limen/` (đoạn từ 1:01: `late/`) | chưa có | Thấp: cần camera/độ sâu |
| 5 | Hai khuông nhạc phát sáng cuộn đều trên nền ảnh tối, tuyết, thẻ tên bài | PYKAMIA | `references/frames/05-pykamia-was/` | `glow-score-scroll-16x9.json` | Khá khớp (thiếu ảnh nền, phông có chân, tuyết nền độc lập với nốt) |
