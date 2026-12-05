---
doc: REFERENCE-VIDEOS.md
doc_title: "Video tham chiếu: ý tưởng, mức tái hiện và lộ trình"
section: "Video 4 (Silentroom, từ 1:01 đến hết): đã làm phần lớn"
path: "Video 4 (Silentroom, từ 1:01 đến hết): đã làm phần lớn"
chunk: video-4-silentroom-tu-1-01-den-het-da-lam-phan-l.md
source_lines: 64-75
source_sha1: 43d7a77ca7
ids: []
---
## Video 4 (Silentroom, từ 1:01 đến hết): đã làm phần lớn

Nền đen; các khung dọc (đường vector uốn cong, piano roll mảnh) **lệch parallax** khi camera trôi, hơi **nghiêng phối cảnh**, kèm **phản chiếu** mờ phía dưới và hạt bokeh mờ nhiều lớp.

| Hiệu ứng | Đã có | Còn thiếu |
|---|---|---|
| Parallax theo lớp | xoay 2D (`layout.rotation`, `anchor`), `scale`, keyframe mọi thuộc tính số, **camera 2D** (`canvas.camera`, T-34c: phóng, dời, trôi, rung) | độ sâu mỗi widget (`depth`) để lệch theo góc nhìn: chưa có; có thể giả bằng keyframe `layout.x` khác nhau theo từng lớp |
| Nghiêng phối cảnh | — | biến đổi phối cảnh cho cả khung widget (Canvas 2D chỉ có affine: cần chia lưới tam giác hoặc vẽ widget ra bề mặt phụ rồi chiếu) |
| Đường vector (Lissajous/vectorscope) | **Đã làm (0.15.0, T-105):** bộ phân tích stereo (`scopeL`/`scopeR`) và widget `VECTORSCOPE` (vệt mờ dần, khung, trục) | không |
| Piano roll dạng đường mảnh, phản chiếu | `PIANO_ROLL` (độ dày, `heightScale`), **phản chiếu** `effects.reflect` (0.15.0, T-106: lật dọc, mờ dần) | không |
| Bokeh, mờ theo độ sâu, bloom | `shadowBlur` làm glow, Particles `AMBIENT` + `BOKEH` (0.15.0) | mờ theo độ sâu (`ctx.filter` không đồng đều giữa trình duyệt; cần thử ở Export Worker), bloom toàn khung |
