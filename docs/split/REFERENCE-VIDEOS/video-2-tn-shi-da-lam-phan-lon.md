---
doc: REFERENCE-VIDEOS.md
doc_title: "Video tham chiếu: ý tưởng, mức tái hiện và lộ trình"
section: "Video 2 (tn-shi): đã làm phần lớn"
path: "Video 2 (tn-shi): đã làm phần lớn"
chunk: video-2-tn-shi-da-lam-phan-lon.md
source_lines: 36-47
source_sha1: 43d7a77ca7
ids: []
---
## Video 2 (tn-shi): đã làm phần lớn

`dark-score-16x9` ghép: Particles (mảnh vuông nhiều màu theo track), **Bản nhạc** phát sáng (glow, aura theo phách) với **màu quầng đổi theo keyframe** (tím → xanh → đỏ, tính năng mới), cột âm thanh đối xứng ở trái, sóng oscilloscope ở phải, tên bài `{title}()`, "Next phase in: `{phase_remaining}`" và dải `[ {pitch_classes} ]`.

| Phần của video | Tình trạng |
|---|---|
| Nền ảnh nhân vật | Có cơ chế (`Derived.background`), nhưng ảnh là tài nguyên phiên của người dùng, không nằm trong preset |
| Phase `Synthesis.xxx()` | Cần người dùng đặt phase ở dự án; preset mặc định dùng tên bài |
| Dải phím `[ C C# E G# A# ]` giữ nguyên vị trí từng nốt | Chủ dự án quyết định **bỏ** (PITCH_STRIP không làm): dải `[ {pitch_classes} ]` dùng Ô chữ như cũ |
| Phiến màu bay lớn, mờ (bokeh) | **Đã làm (0.15.0):** `PARTICLES` có `originX: AMBIENT` (hạt nền liên tục), `sizeSpread`, hình `BOKEH`/`RING`; vẫn chưa mờ theo độ sâu |
| Ký hiệu nhịp `4/4`, `3/4` ở góc | Có `BAR_BEAT`/`TEMPO_INFO`, chưa đặt vào preset |
