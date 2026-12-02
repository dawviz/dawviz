# DAW Visualizer

Trình trực quan hóa dự án âm nhạc (Ableton, Reaper, DAWproject, MIDI…) và xuất video ngay trong trình duyệt, không backend.

**Dùng thử:** [bản demo trên trình duyệt](https://dawviz.github.io/dawviz/app/) (đang phát triển; xin góp ý và [giúp thử xuất video](https://dawviz.github.io/dawviz/)).

| Thư mục | Nội dung |
|---|---|
| `apps/web` | Ứng dụng React + TypeScript + Vite + Tailwind + Framer Motion (Preview, Editor, Settings; timeline lớp; xuất video; en/vi) |
| `apps/parser-lab` | Trang thử thư viện parser (HTML thuần) |
| `packages/*` | `@dawviz/parser-*` (đọc file dự án → Unified AST), `@dawviz/i18n`, `@dawviz/render-core` (khung hình = hàm của `t`) — xem `packages/README.md` |
| `locales/` | Danh mục ngôn ngữ dùng chung (en, vi; cộng đồng thêm: `docs/I18N.md`) |
| `docs/` | Tài liệu: `product/` (BRD, SRS 1.0), `design/` (SDD, TDD), `parser/`, `I18N.md` — xem `docs/README.md` |

**Đóng góp:** xem [CONTRIBUTING.md](CONTRIBUTING.md) (tài liệu, bản dịch, mẫu kiểm chứng, mã). Toàn bộ tài liệu công khai; trang web tài liệu dựng bằng `npm run docs:site`.

**Dùng với AI:** bắt đầu từ [AI_CONTEXT.md](AI_CONTEXT.md) (quy tắc + định tuyến), rồi [ARCHITECTURE.md](ARCHITECTURE.md), [SKELETON.md](SKELETON.md), [PROGRESS.md](PROGRESS.md).

## Bắt đầu
```bash
npm install            # cần mạng; Node >= 22.18
npm test               # parser + Render Core + logic ứng dụng (không cần trình duyệt)
npm run dev            # chạy ứng dụng web (Vite)
npm run build          # kiểm kiểu + build
npm run test:components  # Vitest (thành phần React)
npm run i18n:check     # kiểm danh mục ngôn ngữ
npm run docs:site      # dựng trang web tài liệu (dist-docs/); docs:serve để xem thử
npm run docs:sync      # tách tài liệu, sinh SKELETON/mục lục AI_CONTEXT, kiểm liên kết
npm run docs:check     # chỉ kiểm (exit 1 nếu cũ/hỏng)
```

**Dùng với AI agent:** skill `dawviz` ở `plugins/dawviz/` cho AI viết preset hoặc điều khiển app (`?agent=1`) để làm video; trong Claude Code: `/plugin marketplace add dawviz/dawviz`. Hướng dẫn: [Dùng với AI agent](docs/manual/11-ai-agent.md).

## Tình trạng
- Đã chạy và xanh (2026-12-02): 182 test parser (12 trong số đó cần tệp mẫu ở `test/fixtures/third-party/`, thiếu thì tự bỏ qua), 503 test Render Core, 8 test biểu thức, 579 test logic ứng dụng, 228 test thành phần (Vitest), 38 test công cụ, 6 test trang tài liệu, kiểm i18n, `typecheck`, `build` và `npm run a11y` (0 vi phạm) của `apps/web`. Số mới nhất luôn ở `PROGRESS.md` mục 3.
- **Kiểm tay:** phần lớn đã kiểm trên Chrome, Firefox và Edge; việc còn mở ở `PROGRESS.md` mục 3a.
- **Tài liệu v1.1 (đã chốt 2026-11-12):** phạm vi các bản phát hành 1.0 / 1.1 / 1.2 ở BRD §4.4; tùy biến, danh mục hiệu ứng, biểu thức và kiểm duyệt cộng đồng ở `docs/design/CUSTOMIZATION.md`, `ANIMATION-CATALOG.md`, `EXPRESSIONS.md`. Lịch: `PROGRESS.md` mục 5.1.
- Đã có: nạp Ableton/Reaper/DAWproject/MIDI/FL Studio và các định dạng theo schema, 11 widget phân tích, Bản nhạc, timeline lớp và precomp, xuất video MP4/WebM, lưu phiên và Project Pack, skill cho AI agent. Còn lại của 1.0 và lộ trình: `PROGRESS.md`, BRD mục 4.3.
- **Bản 1.1 (đang làm):** giao diện mới **Datamatics** (một phông mono, mực trên nền tối hoặc trắng, một màu nhấn, mã vạch nốt trên thanh tua, dòng track và Timeline) và thẻ **Thư viện** (preset cộng đồng từ repo [dawviz/dawviz-community](https://github.com/dawviz/dawviz-community), kiểm băm SHA-256). Giao diện 1.0 giữ cố định ở `/app/1.0/` của bản demo.

## Giấy phép
Apache License 2.0 — xem [LICENSE](LICENSE). © 2026 các tác giả DAW Visualizer (DAW Visualizer contributors). Tác giả và ghi công (phong cách Paper theo kênh YouTube Usagin_P): [CREDITS.md](CREDITS.md). Tệp mẫu bên thứ ba không được commit (`test/fixtures/third-party/`), xem [test/fixtures/README.md](test/fixtures/README.md). Bộ kiểu và tài nguyên cộng đồng: [`presets/`](presets/README.md), [`assets/`](assets/README.md) ([hướng dẫn](docs/COMMUNITY-CONTENT.md)). Hướng dẫn đưa dự án lên GitHub lần đầu: [docs/PUBLISHING.md](docs/PUBLISHING.md).
