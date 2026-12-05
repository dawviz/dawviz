---
doc: REFERENCE-VIDEOS.md
doc_title: "Video tham chiếu: ý tưởng, mức tái hiện và lộ trình"
section: "Cách đối chiếu bằng trình duyệt"
path: "Cách đối chiếu bằng trình duyệt"
chunk: cach-doi-chieu-bang-trinh-duyet.md
source_lines: 15-25
source_sha1: 43d7a77ca7
ids: []
---
## Cách đối chiếu bằng trình duyệt

```bash
cd apps/web && npx vite --port 5311 &              # hoặc thêm --serve vào lệnh dưới
node scripts/references/shot.mjs <dawviz-community>/presets/scene/dark-score-16x9.json --times 0:20,0:40 --out references/shots
```

Cách khác, dùng chính skill dawviz (cách C): `node plugins/dawviz/skills/dawviz/scripts/dawviz.mjs --repo . --project bai.mid --audio bai.wav --preset <dawviz-community>/presets/scene/glow-score-scroll-16x9.json --frames 30,90 --out-dir references/shots`; `--audio` là cần thiết cho widget âm thanh, và từ lược đồ 0.14.0 khung chỉ được chụp sau khi bản nhạc và phổ đã xong.

Script `shot.mjs` mở ứng dụng bằng Playwright, nạp dự án (mặc định `test/fixtures/Reaper/BigProject4.rpp`), nhập preset ở cột Phong cách rồi chụp canvas ở các mốc. Đặt ảnh chụp cạnh khung tham chiếu để chỉnh. Fixture không có âm thanh nên các visualizer âm thanh (cột, sóng) không hiện trong ảnh chụp; kiểm riêng bằng dự án có audio.
