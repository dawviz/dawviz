# Ghi công (Credits)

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

**Ý tưởng cho preset và lộ trình widget** (chi tiết: [docs/design/REFERENCE-VIDEOS.md](docs/design/REFERENCE-VIDEOS.md)) lấy từ cách trình bày video của các kênh sau. Chỉ lấy ngôn ngữ trình bày (bố cục, cách dùng màu, kiểu chuyển động); video, khung hình, hình nền và âm nhạc của họ **không** nằm trong repo (thư mục `references/` bị `.gitignore`):

| Kênh | Ý tưởng lấy | Liên kết |
|---|---|---|
| Usagin_P | Bản nhạc nền trắng, thanh nốt ngang, bộ đếm nốt/sự kiện (preset `paper-*`, `paper-light`) | https://www.youtube.com/channel/UCmuKSlUlL4Bpm130dqtxMYQ |
| tn-shi | Khuông nhạc phát sáng đổi màu trên nền tối, hạt, visualizer dọc (preset `dark-score`) | https://www.youtube.com/channel/UC-NStn927rkPlj85972VfoA |
| Emocute | Bảng phân tích nhạc nền hồng nhạt: vòng quãng năm, bậc hợp âm, lưới chấm, đo loudness (lộ trình T-107, T-108) | https://www.youtube.com/channel/UCtM1tg3ZC-GU-ygN46TC9xw |
| Silentroom | Khung dọc parallax/nghiêng, đường vector, phản chiếu, bokeh (lộ trình T-104…T-106) | https://www.youtube.com/channel/UCPEQ8XPcRQQdPsrNRkuyuAw |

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

## Giấy phép trong bản build

- `dist/THIRD-PARTY-NOTICES.txt`: danh sách và văn bản giấy phép của mọi gói npm chạy trong ứng dụng (React, VexFlow, Mediabunny MPL-2.0, Dexie Apache-2.0…), sinh bởi `scripts/gen-third-party.mjs` mỗi lần `npm run build`. Gói nào thiếu tệp giấy phép thì build dừng.

## Phông chữ

- Space Grotesk (chữ trong video) và Inter (giao diện): SIL Open Font License 1.1, giấy phép kèm trong `apps/web/public/fonts/`.

---

# Credits (English)

## Authors

| Who | Role |
|---|---|
| sonarx | Project owner: idea, product design, decisions, testing |
| Claude (Anthropic) | AI assistant: code, documentation and tests, together with the owner |

New contributors (code, translations, presets, assets) are added to this table. See [CONTRIBUTING.md](https://github.com/dawviz/dawviz/blob/main/CONTRIBUTING.md).

## Video styles

**Paper** is based on the video look of the YouTube channel **Usagin_P**, a Vietnamese composer of original tracks and remixes:

- YouTube: https://www.youtube.com/@Usagin_P
- SoundCloud: https://soundcloud.com/usagin-p
- Spotify: https://open.spotify.com/artist/02OwmOseyXmrcLuf3mqLYT

This project is not affiliated with the channel. Usagin_P's music is not included in this repository; to use it, follow the terms the author gives on the channel.

## Format references

- The byte layout of FL Studio project files (`.flp`: event ids, note and Playlist-clip sizes) was cross-checked against the public documentation in SatyrDiamond's [DAWVert](https://github.com/SatyrDiamond/DawVert) (GPL-3.0-or-later) and then verified against a real file. **No code was copied**: `schemas/flp.schema.json` and the engine are written by this project. Details: [docs/spikes/SPIKE-3-FLP.md](docs/spikes/SPIKE-3-FLP.md).

## Sheet music (D-63)

- **VexFlow 5.6** (https://github.com/vexflow/vexflow), MIT licence: lays out the score in the sheet music widget's Worker.
- **fontkit 3** (https://github.com/foliojs/fontkit), MIT licence: reads the outlines of a SMuFL font the user loads (T-94, D-85), loaded in the sheet music Worker only when needed; also used at development time to generate the glyph table.
- **Glyph outlines and metrics** for a small set of symbols, converted from the fonts embedded in VexFlow (`apps/web/src/lib/notation/notationFonts.generated.ts`):
  - Bravura, Petaluma, Petaluma Script, Academico © Steinberg Media Technologies GmbH, SIL Open Font License 1.1 (with Reserved Font Names). Licence text: `apps/web/public/fonts/OFL-SMuFL-Steinberg.txt`, shipped as `fonts/OFL-SMuFL-Steinberg.txt` in the build. The app does not ship the font files and names the styles "Engraved", "Handwritten" and "Old style".
  - Gonville (Simon Tatham): no copyright claimed.
- Spike 4 test data (not in this repository): two pieces from **MAESTRO v3** (Google Magenta, CC BY-NC-SA 4.0), used only for measurements on developer machines. Download: `scripts/notation/README.md`.

## Licences in the build

- `dist/THIRD-PARTY-NOTICES.txt`: list and licence texts of every npm package that runs in the app (React, VexFlow, Mediabunny MPL-2.0, Dexie Apache-2.0…), generated by `scripts/gen-third-party.mjs` on every `npm run build`. The build stops if a package has no licence file.

## Fonts

- Space Grotesk (video text) and Inter (interface): SIL Open Font License 1.1, licences included in `apps/web/public/fonts/`.
