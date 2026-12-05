[English](https://github.com/dawviz/dawviz/blob/main/CREDITS.md) | **Tiếng Việt**

# Ghi công

## Tác giả

| Người | Vai trò |
|---|---|
| sonarx | Chủ dự án: ý tưởng, thiết kế sản phẩm, quyết định, kiểm thử |
| Claude (Anthropic) | Trợ lý AI: viết mã, tài liệu và test cùng chủ dự án |

Người đóng góp mới (mã, bản dịch, preset, tài nguyên) được thêm vào bảng này. Cách đóng góp: [CONTRIBUTING.vi.md](CONTRIBUTING.vi.md).

## Phong cách video

**Bản in (Paper)** dựa theo cách trình bày video của kênh YouTube **Usagin_P**, một nhà soạn nhạc người Việt Nam chuyên sáng tác bài gốc và remix:

- YouTube: https://www.youtube.com/@Usagin_P
- SoundCloud: https://soundcloud.com/usagin-p
- Spotify: https://open.spotify.com/artist/02OwmOseyXmrcLuf3mqLYT

Dự án không liên kết với kênh. Nhạc của Usagin_P không có trong repo này; muốn dùng nhạc đó hãy theo điều kiện tác giả ghi trên kênh.

**Ý tưởng cho preset và lộ trình widget** (chi tiết: [docs/design/REFERENCE-VIDEOS.md](docs/design/REFERENCE-VIDEOS.md)) lấy từ cách trình bày video của năm kênh sau. Chỉ lấy ngôn ngữ trình bày (bố cục, cách dùng màu, kiểu chuyển động); video, khung hình, hình nền và âm nhạc của họ **không** nằm trong repo (thư mục `references/` bị `.gitignore`):

| Kênh | Ý tưởng lấy | Liên kết |
|---|---|---|
| Usagin_P | Bản nhạc nền trắng, thanh nốt ngang, bộ đếm nốt/sự kiện (preset `paper-*`, `paper-light-1x1`) | https://www.youtube.com/channel/UCmuKSlUlL4Bpm130dqtxMYQ |
| tn-shi | Khuông nhạc phát sáng đổi màu trên nền tối, hạt, visualizer dọc (preset `dark-score-16x9`) | https://www.youtube.com/channel/UC-NStn927rkPlj85972VfoA |
| Emocute | Bảng phân tích nhạc nền hồng nhạt: vòng quãng năm, bậc hợp âm, lưới chấm, đo loudness (preset `analysis-dashboard-16x9`) | https://www.youtube.com/channel/UCtM1tg3ZC-GU-ygN46TC9xw |
| Silentroom | Khung dọc parallax/nghiêng, đường vector, phản chiếu, bokeh (preset `mirror-panels-16x9`) | https://www.youtube.com/channel/UCPEQ8XPcRQQdPsrNRkuyuAw |
| PYKAMIA | Hai khuông nhạc phát sáng cuộn đều trên nền tối, tuyết, thẻ tên bài (preset `glow-score-scroll-16x9`) | https://www.youtube.com/@PYKAMIA |

Dự án không liên kết với các kênh này.

## Tham chiếu định dạng

- Cấu trúc byte của tệp FL Studio (`.flp`: id sự kiện, kích thước nốt và clip Playlist) được đối chiếu với mô tả công khai của [DAWVert](https://github.com/SatyrDiamond/DawVert) của SatyrDiamond (GPL-3.0-or-later) rồi kiểm lại bằng tệp thật. **Không sao chép mã**; schema `schemas/flp.schema.json` và engine do dự án tự viết. Chi tiết: [docs/spikes/SPIKE-3-FLP.md](docs/spikes/SPIKE-3-FLP.md).

## Bản nhạc (D-63)

- **VexFlow 5.6** (https://github.com/vexflow/vexflow), giấy phép MIT: dàn trang bản nhạc trong Worker của widget Bản nhạc.
- **fontkit 3** (https://github.com/foliojs/fontkit), giấy phép MIT: đọc đường viền phông SMuFL người dùng tự nạp (T-94, D-85), chỉ nạp trong Worker Bản nhạc khi cần; cũng dùng lúc phát triển để sinh bảng glyph.
- **Đường viền và số đo glyph** của một tập nhỏ ký hiệu, chuyển từ các phông nhúng trong VexFlow (`apps/web/src/lib/notation/notationFonts.generated.ts`):
  - Bravura, Petaluma, Petaluma Script, Academico © Steinberg Media Technologies GmbH, SIL Open Font License 1.1 (có Reserved Font Name). Văn bản giấy phép: `apps/web/public/fonts/OFL-SMuFL-Steinberg.txt`. Ứng dụng không phân phối tệp phông, và gọi các kiểu là "In", "Viết tay", "Cổ điển". Bản build có `fonts/OFL-SMuFL-Steinberg.txt`.
  - Gonville (Simon Tatham): không giữ bản quyền.
- Dữ liệu thử của Spike 4 (không có trong repo): hai bài trong bộ **MAESTRO v3** (Google Magenta, CC BY-NC-SA 4.0), chỉ dùng để đo trên máy của nhóm phát triển. Cách tải: `scripts/notation/README.md`.

## Nhập ảnh Photoshop (D-79)

- **ag-psd 34.2.3** (https://github.com/Agamnentzar/ag-psd), giấy phép MIT: đọc tệp Photoshop (`.psd`) trong Worker của ứng dụng, chỉ tải khi người dùng mở tệp PSD. Hai phụ thuộc `pako` và `base64-js` cũng dùng giấy phép MIT.

## Giấy phép trong bản build

- `dist/THIRD-PARTY-NOTICES.txt`: danh sách và văn bản giấy phép của mọi gói npm chạy trong ứng dụng (React, VexFlow, Mediabunny MPL-2.0, Dexie Apache-2.0…), sinh bởi `scripts/gen-third-party.mjs` mỗi lần `npm run build`. Gói nào thiếu tệp giấy phép thì build dừng.

## Phông chữ

- Space Grotesk (chữ trong video; các độ đậm 300/400/700) và JetBrains Mono (giao diện): SIL Open Font License 1.1, giấy phép kèm trong `apps/web/public/fonts/` (`OFL-SpaceGrotesk.txt`, `OFL-JetBrainsMono.txt`).
