---
doc: REFERENCE-VIDEOS.md
doc_title: "Video tham chiếu: ý tưởng, mức tái hiện và lộ trình"
section: "Video 5 (PYKAMIA, piano): đã làm phần lớn"
path: "Video 5 (PYKAMIA, piano): đã làm phần lớn"
chunk: video-5-pykamia-piano-da-lam-phan-lon.md
source_lines: 76-95
source_sha1: 43d7a77ca7
ids: []
---
## Video 5 (PYKAMIA, piano): đã làm phần lớn

Bản nhạc **hai khuông tách rời**: khuông trên (tay phải) màu vàng nhạt, khuông dưới (tay trái) màu tím nhạt, mỗi khuông trượt đều sang trái với tốc độ riêng của nó (vạch nhịp hai khuông không thẳng hàng). Vạch phát cố định ở khoảng 37% bề rộng. **Nốt chỉ hiện khi tới vạch phát** (viết ra rồi trôi sang trái), bên phải vạch phát chỉ còn dòng kẻ mờ. Nốt đang vang là điểm sáng trắng lớn có vòng quầng. Nền là ảnh minh hoạ tối, tuyết trắng nhỏ lơ lửng, thẻ tên (nghệ sĩ in hoa, tên bài nghiêng, dòng phụ nhỏ) ở giữa đáy, nhãn tempo `♩ = 84` ở đầu khuông.

`glow-score-scroll-16x9.json` làm bằng:

- **Một widget Bản nhạc** trên mọi track, `splitPitch` 60, `staffView: GRAND`, `inkColor` vàng cho khuông trên và `inkColorLower` tím cho khuông dưới (bản trước dùng hai widget `TREBLE`/`BASS` chồng nhau, để lại mảnh dấu ngoặc nhọn thừa giữa hai khuông). Bản cũ ghi: mỗi widget chỉ hiện một khuông trong cửa sổ dọc cố định nên bố cục không phụ thuộc tầm nốt của dự án (bản trước dùng mặt nạ cố định, hỏng với dự án thật). Hai khuông cuộn cùng nhịp (một bản dàn), chưa độc lập như video; mặt nạ `LUMA` chỉ dùng để làm mờ dòng kẻ bên phải vạch phát. Trên dự án lớn (BigProject4) nốt có thể tới vạch phát lệch khoảng 0,1–0,2 giây.
- **Cuộn đều** (`layoutMode: SCROLL`, `scrollSpeed: STEADY`, lược đồ 0.14.0): bề rộng ô tỉ lệ thời lượng, một tốc độ không đổi, nốt tới vạch phát đúng lúc (lệch dưới 0,1 giây); `scrollAnchor: 0.375`.
- **Viết tay** (`reveal: WRITE`, `writeMs: 120`) để nốt chỉ hiện khi tới lượt; mặt nạ `LUMA` có dải chuyển sáng → xám làm dòng kẻ bên phải vạch phát mờ đi; `glow` + `aura: STEADY` cho quầng sáng; `zoom` nhấp nhẹ ở nốt đang vang.
- Hai widget gán track 0 (tay phải) và track 1 (tay trái); dự án khác thứ tự track thì đổi `assignedTrackIndices` (và `trackMappingMode: MANUAL`).
- Hạt tuyết bằng `PARTICLES` (`originX: SPREAD`, tròn nhỏ, rơi chậm), nền bằng `SHAPE` có dải màu toả tròn, thẻ tên bằng ba ô chữ.

| Phần của video | Tình trạng |
|---|---|
| Ảnh nền nhân vật và đàn piano | Cơ chế có (`Derived.background`), nhưng ảnh là tài nguyên phiên của người dùng; preset dùng dải màu thay thế |
| Phông có chân (serif, nghiêng) ở thẻ tên | Chỉ đóng gói Space Grotesk; thẻ tên dùng phông này (người dùng nạp phông riêng thì đổi được) |
| Tuyết lơ lửng khắp khung độc lập với nhạc | `PARTICLES` chỉ phát theo nốt (khởi từ mép trên); chưa có chế độ phát nền liên tục |
| Dòng kẻ trái vạch phát sáng hơn phải | Làm bằng mặt nạ `LUMA`; lửa quanh dòng kẻ chưa có |
| Khuông nhạc thật của bài | Không có (không có tệp dự án của bài); kiểm bằng bản nhạc piano giả tạo |
