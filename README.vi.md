[English](https://github.com/dawviz/dawviz/blob/main/README.md) | **Tiếng Việt**

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="apps/web/public/logo-dark.svg" />
    <img alt="Logo DAW Visualizer" src="apps/web/public/logo-light.svg" width="120" />
  </picture>

  <h1>DAW Visualizer</h1>

  <p><strong>Biến dự án DAW của bạn thành video nhạc: piano roll, bản nhạc, hợp âm và số liệu chạy theo bài, khớp từng khung hình, dựng hoàn toàn trong trình duyệt.</strong></p>

  <p>
    <a href="https://dawviz.github.io/dawviz/app/"><img src="https://img.shields.io/badge/Mở_app-dawviz.github.io-FF3B30?style=flat-square&labelColor=121212" alt="Mở app" /></a>
    <a href="https://github.com/dawviz/dawviz/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/dawviz/dawviz/ci.yml?branch=main&style=flat-square&label=CI&labelColor=121212" alt="CI" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-3A3A3A?style=flat-square&labelColor=121212" alt="Apache-2.0" /></a>
    <a href="#riêng-tư"><img src="https://img.shields.io/badge/chạy_100%25_trong_trình_duyệt-3A3A3A?style=flat-square&labelColor=121212" alt="chạy 100%25 trong trình duyệt" /></a>
    <a href="https://ko-fi.com/sonarx"><img src="https://img.shields.io/badge/Ko--fi-ủng_hộ-FF3B30?style=flat-square&logo=ko-fi&logoColor=white&labelColor=121212" alt="Ko-fi" /></a>
  </p>
</div>

<div align="center">
  <a href="https://dawviz.github.io/dawviz/app/"><img src="docs/images/readme/showcase.webp" alt="Video làm bằng DAW Visualizer từ một dự án Reaper của chính repo này" width="100%" /></a>
  <sub>Làm trong DAW Visualizer từ một dự án Reaper có sẵn trong repo, bằng skill AI agent đi kèm. Không chỉnh sửa gì ngoài app.</sub>
  <br /><br />
  <a href="https://dawviz.github.io/dawviz/app/"><img src="https://img.shields.io/badge/%E2%96%B6_M%E1%BB%9F_DAW_Visualizer-FF3B30?style=for-the-badge&labelColor=121212" alt="Mở DAW Visualizer" height="40" /></a>
</div>

## App làm được gì

Thả vào đúng tệp dự án bạn đang có. DAW Visualizer đọc nốt, tempo, marker và automation thẳng từ tệp rồi dựng thành video để bạn tạo kiểu, làm chuyển động và xuất ra, không cần xuất MIDI hay render từng track trước.

- **Mở dự án nguyên trạng.** Ableton Live, Reaper, FL Studio, DAWproject (Bitwig, Studio One), MIDI và `.kar` karaoke; Logic Pro, Pro Tools, Cubase đang thử nghiệm.
- **Piano roll sống động.** Kiểu nốt, chuyển động nốt, phát sáng khi nốt chạm, hạt, và kiểu nét vẽ tay.
- **Bản nhạc.** Khuông đôi viết từ các track của bạn; nốt đang phát sáng lên và phóng to. Phông nhạc In, Viết tay, Cổ điển, hoặc nạp phông SMuFL của riêng bạn.
- **Hòa âm nhìn là hiểu.** Tên và bậc hợp âm, nhận diện giọng, vòng cao độ theo nửa cung hoặc vòng quãng năm.
- **Widget phân tích.** Tempo, ô nhịp và phách, velocity, mật độ nốt, lưới nốt, pad trống, tổng quan bản phối, tên đoạn theo marker, lời bài hát, automation.
- **Chạy theo bản mix.** Nạp âm thanh để thêm phổ tần (cột, đường, xoắn ốc) và đồng hồ mức.
- **Trình dựng thật sự.** Lớp và precomp, keyframe với đường cong easing, biểu thức kiểu After Effects, mặt nạ lộ hình, chữ có số liệu chạy theo bài như `{bpm}`, `{chord}`, và nạp tệp Photoshop (PSD).
- **Xuất tới 4K.** MP4, WebM, MOV hoặc MKV với mọi tỉ lệ khung, hoặc chuỗi PNG nền trong suốt để ghép trong phần mềm dựng.
- **Thư viện cộng đồng.** Duyệt phong cách video, xem trước ngay trên bài của bạn, cài một chạm, và chia sẻ phong cách của bạn.
- **Dùng được với AI agent.** Skill cho agent như Claude Code viết phong cách hoặc điều khiển app và xuất video giúp bạn.

## Tệp mở được

| Phần mềm | Tệp | Trạng thái |
| :--- | :--- | :--- |
| Ableton Live | `.als`, `.alp` | Hỗ trợ |
| Reaper | `.rpp` | Hỗ trợ |
| FL Studio 12+ | `.flp` | Hỗ trợ (nốt Pattern trên Playlist) |
| Bitwig, Studio One và phần mềm khác | `.dawproject` | Hỗ trợ |
| Mọi DAW | `.mid`, `.midi`, `.kar` | Hỗ trợ |
| Logic Pro | `.logicx` (nén zip) hoặc `ProjectData` | Thử nghiệm |
| Pro Tools | `.ptx`, `.ptf` | Thử nghiệm (track MIDI; tự nhập tempo) |
| Cubase | `.cpr` | Thử nghiệm (chưa đọc nốt: xuất DAWproject hoặc MIDI) |

Chi tiết và giới hạn: [Mở dự án](docs/manual/01-mo-du-an.md).

## Dùng thế nào

1. **Mở** tệp dự án. Chưa có sẵn? Bấm **Thử với dự án mẫu**.
2. **Chọn phong cách** ở cột bên trái của thẻ Dựng, hoặc tự sắp xếp widget ngay trên khung và Timeline. Nạp bản mix để các widget âm thanh chạy.
3. **Xuất video**: chọn kích thước, tỉ lệ (16:9, 9:16, 1:1…) và định dạng.

Mới dùng? Đọc [hướng dẫn sử dụng](https://dawviz.github.io/dawviz/).

## Giao diện app

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/preview-dark.webp" />
  <img alt="Thẻ Dựng: phong cách video và bài" src="docs/images/readme/preview-light.webp" width="100%" />
</picture>

<table>
  <tr>
    <td width="50%"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/editor-dark.webp" />
  <img alt="Thẻ Dựng: lớp, timeline và keyframe" src="docs/images/readme/editor-light.webp" width="100%" />
</picture><br /><sub><b>Chỉnh sửa:</b> lớp, timeline và keyframe</sub></td>
    <td width="50%"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/library-dark.webp" />
  <img alt="Thẻ Thư viện" src="docs/images/readme/library-light.webp" width="100%" />
</picture><br /><sub><b>Thư viện:</b> phong cách cộng đồng, xem trước trên bài của bạn</sub></td>
  </tr>
  <tr>
    <td width="50%"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/start-dark.webp" />
  <img alt="Màn hình bắt đầu" src="docs/images/readme/start-light.webp" width="100%" />
</picture><br /><sub><b>Bắt đầu:</b> thả dự án hoặc thử dự án mẫu</sub></td>
    <td width="50%"><picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/readme/settings-dark.webp" />
  <img alt="Thẻ Cài đặt" src="docs/images/readme/settings-light.webp" width="100%" />
</picture><br /><sub><b>Cài đặt:</b> giao diện, màu nhấn, preset</sub></td>
  </tr>
</table>

<sub>Ảnh chụp đổi theo giao diện sáng/tối bạn đang dùng: đổi giao diện để xem cả hai.</sub>

## Riêng tư

**Không có máy chủ. Tệp của bạn không rời khỏi máy.** Đọc dự án, phân tích nốt, vẽ khung hình và mã hóa video đều chạy trong trình duyệt. Không tải gì lên, không theo dõi người dùng. Phiên làm việc lưu trong trình duyệt; Project Pack giúp mang dự án kèm tài nguyên sang máy khác.

## Ủng hộ dự án

DAW Visualizer miễn phí, mã nguồn mở và được làm độc lập. Nếu app giúp bạn bớt một buổi tối dựng video hoặc làm bài nhạc nổi bật hơn, bạn có thể mời mình một ly cà phê để dự án đi tiếp.

<a href="https://ko-fi.com/sonarx"><img src="https://ko-fi.com/img/githubbutton_sm.svg" alt="Ủng hộ trên Ko-fi" /></a>

## Đóng góp

Phần lớn không cần viết mã:

- **Gửi dự án mẫu** để nhiều phiên bản DAW mở đúng hơn, nhất là Logic, Pro Tools, Cubase và FL Studio: dùng [mẫu gửi tệp](https://github.com/dawviz/dawviz/issues/new?template=sample-file.yml).
- **Chia sẻ phong cách** bạn làm: nút **Chia sẻ thành preset…**, rồi gửi lên [dawviz-community](https://github.com/dawviz/dawviz-community).
- **Dịch** app sang ngôn ngữ của bạn: [docs/I18N.md](docs/I18N.md).
- **Ý tưởng và lỗi:** [Discussions](https://github.com/dawviz/dawviz/discussions) và [Issues](https://github.com/dawviz/dawviz/issues).

Xem [CONTRIBUTING.vi.md](CONTRIBUTING.vi.md). Commit cần ký DCO (`git commit -s`).

## Dành cho lập trình viên

<details>
<summary><strong>Chạy trên máy, cấu trúc repo, làm việc với AI</strong></summary>

<br />

```bash
npm install            # Node >= 22.18
npm run dev            # ứng dụng web (Vite)
npm test               # parser, Render Core và logic ứng dụng (không cần trình duyệt)
npm run build          # kiểm kiểu + build
npm run docs:sync      # tách tài liệu, sinh SKELETON và mục lục, kiểm liên kết
```

| Thư mục | Nội dung |
| :--- | :--- |
| `apps/web` | Ứng dụng: React, TypeScript, Vite, Tailwind |
| `packages/*` | Parser (tệp dự án → Unified AST), `render-core` (khung hình là hàm thuần của thời gian), i18n, biểu thức |
| `plugins/dawviz` | Skill cho AI agent. Trong Claude Code: `/plugin marketplace add dawviz/dawviz` ([hướng dẫn](docs/manual/11-ai-agent.md)) |
| `locales/` | Chuỗi giao diện (en, vi) |
| `docs/` | Tài liệu sản phẩm và thiết kế, hướng dẫn sử dụng tiếng Việt và tiếng Anh |

Bắt đầu từ [AI_CONTEXT.md](AI_CONTEXT.md), rồi [ARCHITECTURE.md](ARCHITECTURE.md). Việc đã xong và sắp làm: [PROGRESS.md](PROGRESS.md).

</details>

## Giấy phép

[Apache License 2.0](LICENSE). © 2026 các tác giả DAW Visualizer. Ghi công: [CREDITS.vi.md](CREDITS.vi.md). Phong cách và tài nguyên cộng đồng mang giấy phép riêng.
