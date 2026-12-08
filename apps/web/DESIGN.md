---
name: DAW Visualizer
description: Bài nhạc đọc như một bảng dữ liệu: mực trên một lớp nền, một đỏ có vai trò, nốt vẽ thành mã vạch, khung video trắng sáng nhất màn hình.
# Nguồn giá trị: apps/web/src/index.css (token theme, dạng "r g b"), tailwind.config.js (thang chữ, bo góc, phông) và lib/theme.ts. Theme tối là mặc định; khoá *-light là theme sáng. Màu nhấn dưới đây là bảng Đỏ tín hiệu (mặc định); ba bảng còn lại: accent-studio, accent-brass, accent-riso.
colors:
  bg: "#121212"
  surface: "#121212"
  surface-raised: "#1C1C1C"
  tray: "#121212"
  line: "#505050"
  line-control: "#8E8E8E"
  line-strong: "#E0E0E0"
  text: "#E0E0E0"
  text-muted: "#9A9A9A"
  text-faint: "#858585"
  accent: "#FF3B30"
  accent-text: "#121212"
  selection: "#3A3A3A"
  danger: "#FF8A80"
  warning: "#E8B44A"
  success: "#7FC48A"
  guide: "#008C9E"
  accent-studio: "#FF6A2B"
  accent-brass: "#C9A467"
  accent-riso: "#FF5CB8"
  bg-light: "#F2F2F0"
  surface-light: "#F2F2F0"
  surface-raised-light: "#FAFAF9"
  tray-light: "#E4E4E1"
  line-light: "#BBBBB9"
  line-control-light: "#6D6D6C"
  line-strong-light: "#141414"
  text-light: "#141414"
  text-muted-light: "#5E5E5E"
  text-faint-light: "#666664"
  accent-light: "#CE261C"
  accent-text-light: "#FFFFFF"
  selection-light: "#D0D0CC"
  danger-light: "#951A12"
  warning-light: "#8A5A00"
  success-light: "#2E6B34"
  accent-studio-light: "#BE3D04"
  accent-brass-light: "#85642E"
  accent-riso-light: "#BE2C7B"
typography:
  display:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  headline:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 700
  title:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 700
    letterSpacing: "0.08em"
  body:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "18px"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: "16px"
    letterSpacing: "-0.02em"
rounded:
  none: "0px"
  sm: "1px"
  md: "2px"
spacing:
  unit: "4px"
  hit: "24px"
  panel-x: "16px"
  row: "24px"
  top-bar: "48px"
  control: "28px"
components:
  button:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    rounded: "{rounded.none}"
    height: "{spacing.control}"
    padding: "0 10px"
  button-primary:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    rounded: "{rounded.none}"
    height: "{spacing.control}"
    padding: "0 10px"
  segment-selected:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    rounded: "{rounded.none}"
  toggle-on:
    backgroundColor: "{colors.selection}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    size: "{spacing.hit}"
  list-item-selected:
    backgroundColor: "{colors.text}"
    textColor: "{colors.bg}"
    rounded: "{rounded.none}"
    height: "32px"
  tab-active:
    textColor: "{colors.text}"
    typography: "{typography.body}"
    height: "{spacing.top-bar}"
  input-number:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    height: "{spacing.hit}"
  dialog:
    backgroundColor: "{colors.bg}"
    textColor: "{colors.text}"
    rounded: "{rounded.none}"
    padding: "20px"
  keyframe-selected:
    backgroundColor: "{colors.accent}"
    size: "10px"
  keyframe:
    backgroundColor: "{colors.surface}"
    size: "10px"
---

# Design System: DAW Visualizer (apps/web)

Tệp này ghi lại giao diện web **bản 1.1** đã dựng theo thế giới **Datamatics** (D-82, T-160 (a)–(e); viết lại từ bản dựng ngày 2026-12-02). Mọi giá trị lấy từ mã: token ở `src/index.css` và `lib/theme.ts`, thang chữ và bo góc ở `tailwind.config.js`, component ở `src/components/`; ảnh chụp bản dựng (1440×900, tiếng Việt, sáng và tối) dùng để đối chiếu. Nguồn quyết định: [UI-DIRECTION](../../docs/design/UI-DIRECTION.md) mục 8.5 (hướng), 8.7 (phông, mã vạch, AA, thanh phát), 8.8 (màn khởi đầu); BRD D-52 (theme chỉ đổi màu), D-57, D-82, D-83 (giao diện 1.0 ở `/app/1.0/`), D-84 (phông và cỡ chữ). Hợp đồng hướng đi: `.impeccable/surfaces/src-app-tsx.md`. Khi hai nơi lệch nhau, UI-DIRECTION và BRD thắng, và tệp này phải sửa theo; chỗ mã và hợp đồng đang lệch nhau nằm ở cuối mỗi mục liên quan, không bị ghi thành luật.

Hệ 1.0 (D + A + E: phần cứng studio, bản in Thuỵ Sĩ, bản in thử; Inter; nút chính màu nhấn) không còn trong ứng dụng; nó sống ở `/app/1.0/` như một bản dựng riêng, không có công tắc giao diện cũ. Khi thêm component hay mẫu bố cục mới, cập nhật mục Components/Layout trong cùng lần sửa (AI_CONTEXT quy tắc 3b).

## Overview

**Creative North Star: "Bài nhạc đọc như một bảng dữ liệu"**

Giao diện là một bảng dữ liệu đen trắng: mực trên một lớp nền, một phông mono đều chữ, số căn phải, kẻ mảnh thay cho hộp. Trang trí duy nhất là chính nốt nhạc của dự án, vẽ thành **mã vạch** vạch dọc 1 px: dưới mỗi track, trong làn Nhạc của timeline, trên thanh tua, và làm dấu vân tay của preset ở Thư viện. Ở giữa là khung video trắng của preset, vật sáng nhất màn hình; giao diện lùi lại phía sau nó.

Màu gần như không có: nền, mực, hai bậc chữ phụ, và đúng một màu nhấn (Đỏ tín hiệu mặc định) dành cho vài vai trò, nên mỗi lần nó xuất hiện là một tín hiệu: thẻ đang mở, vạch chọn, keyframe đang chọn, phần đã phát, tiêu điểm. Chọn một thứ được báo bằng **đảo nền** (nền mực, chữ màu nền) hoặc vạch 4 px, không bằng hộp, bóng hay tô màu. Thế giới này không nhận gradient, phát sáng, kính mờ, thẻ nổi hay nút viên thuốc; bo góc 0–2 px.

Theme chỉ đổi màu trên cấu trúc cố định (D-52); khung video không bao giờ đổi theo theme (D-51).

**Key Characteristics:**
- Khung preview là video, luôn theo preset video (mặc định "Bản in" nền trắng, D-51), kể cả khi theme app tối; trong theme sáng nó có viền mực 1 px trên khay `tray`.
- Một lớp nền cho mọi vùng (`bg` = `surface`); phân vùng bằng kẻ 1 px, không thẻ, không bóng.
- Một phông mono tự host (JetBrains Mono) cho mọi chữ; số đều (tabular), căn phải; tiêu đề mục in hoa đậm giãn 0,08 em.
- Mã vạch nốt là nét riêng và là trang trí duy nhất; nó có thông tin (mật độ nốt theo thời gian) và luôn `aria-hidden` kèm số nốt bằng chữ.
- Chọn bằng đảo nền hoặc vạch 4 px; nút chính nền mực; đổi trạng thái tức thì.
- Dày đặc nhưng chịu được 15+ track và inspector ở chế độ Nâng cao dài gấp ba.

### Named Rules
**The Two Worlds Rule.** Theme app không bao giờ chạm vào khung video, và preset video không bao giờ chạm vào giao diện app. Bất kỳ token app nào xuất hiện bên trong canvas là lỗi.

**The Colour-Only Theme Rule.** Một theme chỉ được khai báo giá trị cho các token màu đã định (`THEME_TOKENS` trong `lib/theme.ts`). Phông, cỡ, khoảng cách, bo góc, bố cục và component không thuộc theme; CSS tuỳ ý không được nhận (D-52).

**The Barcode-Is-The-Ornament Rule.** Mã vạch nốt là trang trí duy nhất của giao diện, và nó phải mang thông tin (nốt thật của dự án, hoặc dấu vân tay băm của preset). Không thêm hoạ tiết, hình minh hoạ hay đường trang trí khác.

## Colors

Chiến lược: đen trắng như nghệ thuật dữ liệu, mực trên một lớp nền, cộng đúng một màu nhấn có vai trò. Giá trị **đã kiểm AA tự động** (`lib/theme.test.ts` đọc `src/index.css`; 4 bảng màu × 2 nền, cộng các luật tô nhạt `STATE_RULES` trong `lib/theme.ts`).

### Primary
Mỗi bảng màu dựng sẵn chỉ đổi màu nhấn (`data-palette` = `signal`, `studio`, `brass`, `riso` trên `<html>`). `accent-text` là chữ trên nền nhấn: trắng ở nền sáng, `bg` ở nền tối.

| Bảng màu | `accent` sáng | `accent` tối |
| :--- | :--- | :--- |
| **Đỏ tín hiệu** (mặc định, `signal`) | `#CE261C` | `#FF3B30` |
| **Cam studio** (`studio`) | `#BE3D04` | `#FF6A2B` |
| **Đồng** (`brass`) | `#85642E` | `#C9A467` |
| **Hồng riso** (`riso`) | `#BE2C7B` | `#FF5CB8` |

Lựa chọn đã lưu từ 1.0: "Bản in đỏ" (`print`) đổi thành Đỏ tín hiệu, ba bảng còn lại giữ nguyên (`LEGACY_PALETTES` trong `lib/theme.ts`, `public/theme-boot.js`).

Vai trò của màu nhấn, và chỉ những vai trò này: **thẻ đang mở** (gạch dưới 2 px), **vạch chọn 4 px** (mục đang chọn của danh sách phong cách video, danh mục Thư viện, hàng lớp, dòng Timeline keyframe, bước hiện tại của menu Lịch sử; cùng vai trò: khung chọn nét đứt của widget đang chọn trên canvas Editor), **keyframe đang chọn**, **phần đã phát** (thanh tua và mã vạch, bên trái đầu phát), **`focus`** (vòng 2 px, `focus` = `accent`). Ngoài ra có hai kiểu tô nhạt đã có luật AA ở `STATE_RULES`: vùng thả tệp (`accent/10`, `accent/15`) và hàng đang được tô khi kéo qua nhiều dòng trên Timeline keyframe (`accent/15`). Mọi thứ khác đang bật hay đang chọn (ô tick và chip chọn track, nút Gắn nhạc nhanh đang gắn nhạc, hàng lớp đang chọn, `.tog`, `.btn-toggle`, đoạn track của lớp đang chọn) dùng đảo nền hoặc `selection`, thanh tiến trình và liên kết trong hộp Xuất là mực (T-160, 2026-12-03). Nút "Xuất video" là nền mực đặc, không phải nền nhấn.

### Neutral
| Token | Sáng | Tối | Vai trò |
| :--- | :--- | :--- | :--- |
| `bg` = `surface` | `#F2F2F0` | `#121212` | Một lớp nền cho mọi vùng; không panel riêng |
| `surface-raised` | `#FAFAF9` | `#1C1C1C` | Ô nhập, menu, hover |
| `tray` | `#E4E4E1` | `#121212` | Khay sân khấu quanh khung video; chỉ chứa khung và lớp phủ |
| `line` | `#BBBBB9` | `#505050` | Kẻ phân vùng 1 px (mực 25 % / 30 %); không bao giờ là viền duy nhất của điều khiển |
| `line-control` | `#6D6D6C` | `#8E8E8E` | Viền điều khiển (mực 60 %, 3:1) |
| `line-strong` | `#141414` | `#E0E0E0` | Mực: kẻ nhấn mạnh, viền hộp thoại, vòng hover của nút chính |
| `text` | `#141414` | `#E0E0E0` | Chữ chính (mực), mã vạch tĩnh, nền của ô đảo nền |
| `text-muted` | `#5E5E5E` | `#9A9A9A` | Nhãn, chú thích, đơn vị |
| `text-faint` | `#666664` | `#858585` | Bậc chữ phụ thứ ba (vẫn đạt 4,5:1), sóng âm mờ |

### Trạng thái và thanh phát
`danger` `#951A12` / `#FF8A80`, `warning` `#8A5A00` / `#E8B44A`, `success` `#2E6B34` / `#7FC48A` (sáng / tối), mỗi lỗi và cảnh báo luôn kèm biểu tượng; `selection` `#D0D0CC` / `#3A3A3A` (nền chữ được chọn, bước hiện tại của menu Lịch sử, đoạn track của lớp đang chọn); thanh tua: `scrub-played` = `accent` (phần đã phát), `scrub-rest` = `line-control`; `waveform` = `text-faint`. `guide` (đường gióng ở Edit Mode, REQ-GRAPHICS-02) là `#008C9E` ở cả hai nền, vẽ trên khung video nên không đổi theo theme (D-55).

### Named Rules
**The One Red, Five Roles Rule.** Mỗi màn hình chỉ có một màu nhấn, dùng cho đúng năm vai trò kể trên. Không có màu nhấn thứ hai, không gradient, không phát sáng. Một thứ chỉ "đang chọn" thì dùng đảo nền hoặc vạch, không tô nhấn.

**The Danger-Is-Not-Accent Rule.** `danger` phải khác rõ `accent` (đỏ tín hiệu và `danger` chỉ cách nhau 1,55–1,61:1), nên lỗi luôn đi kèm biểu tượng cảnh báo, để nút xuất và phần đã phát không bị đọc như lỗi.

**The Faint-Is-Still-Text Rule.** `text-faint` là chữ, nên đạt 4,5:1 trên `bg`, `surface` và `surface-raised` như mọi chữ khác. Chi tiết nhạt hơn mức đó không phải chữ (đường kẻ, dấu cắt, vạch chia) và dùng token kẻ.

**The Visible-Edge Rule.** Điều khiển nhận ra được nhờ `line-control` (3:1 trên cả ba nền và trên khay, WCAG 1.4.11). `line` chỉ để phân vùng.

**The Accent-Anywhere Rule.** `accent` đạt 4,5:1 trên `bg`, `surface` và `surface-raised`, `accent-text` đạt 4,5:1 trên `accent`; trên khay chỉ cần 3:1 vì khay không có chữ màu nhấn (`accent` sáng chỉ 4,21–4,30:1 trên khay, UI-DIRECTION 8.7). Khi chỉnh hoặc thêm bảng màu, giữ tông và độ rực (OKLCH H, C), chỉ dịch độ sáng L.

## Typography

**Body Font:** JetBrains Mono 400 và 700 (OFL), tự host qua `@fontsource/jetbrains-mono` (fallback `ui-monospace, monospace`), D-84. Cả `font-sans` lẫn `font-mono` của Tailwind trỏ về nó.
**Display Font:** cùng JetBrains Mono; không có phông display riêng.
**Label/Mono Font:** cùng JetBrains Mono.

**Character:** Một phông mono làm mọi việc, như bảng dữ liệu: rõ, đều, mọi chữ số đã thẳng cột, có glyph tiếng Việt đầy đủ. Cá tính đến từ trật tự, kẻ mảnh và mã vạch, không từ phông. Nhãn dài tiếng Việt là rủi ro chính của bề rộng ký tự cố định (đo ở UI-DIRECTION 8.7): nhãn dài hơn cột được xuống hai dòng thay vì cắt mất nghĩa.

### Hierarchy
Thang cố định (px, không co giãn theo khung), theo `tailwind.config.js` và các lớp đang dùng:
- **Display** (700, 24 px, `text-2xl`, số đều): vị trí nhạc `036.2.1` ở thanh phát; chỉ có một chỗ.
- **Headline** (700, 15 px): tên widget đang chọn ở Editor, câu mời thả tệp.
- **Title** (700, 12 px `text-sm`, in hoa, giãn `0.08em`; D-84): tên ứng dụng, tiêu đề mục inspector và panel (`01 BÀI`, `TIMELINE VÀ KEYFRAME`, `PHONG CÁCH VIDEO`, `DANH MỤC`, `BẢNG CHỈNH`, `THUỘC TÍNH WIDGET`); tiêu đề hộp thoại, tên thẻ preset cùng 12 px đậm nhưng không in hoa. Không còn cỡ 13 px.
- **Body** (400, 12 px, dòng 18 px, `text-sm`): chữ chính, tên lớp và track, giá trị, ô nhập, thẻ trên thanh trên (đang mở: đậm).
- **Label** (400, 11 px, dòng 16 px, giãn `-0.02em`, `text-xs`): nhãn inspector, nút, ô số có đơn vị, chữ phụ trong hộp thoại; nhãn thước Timeline, chip khi kéo, tên thanh (`text-[11px]`) cùng cỡ.
Các ràng buộc đã chốt:
- **Nhãn mục** (`01 Bài`, `02 Track`…): số mục `text-muted` đứng trước tên mục; xem `InspectorSection`.
- **Số liệu:** `font-variant-numeric: tabular-nums`, căn phải trong cột.
- **Nhãn `ADV`:** nhãn nhỏ đánh dấu dòng chỉ có ở chế độ Nâng cao.
- **Cột nhãn inspector** rộng ≥ 144 px; nhãn dài hơn xuống hai dòng.

Phông trong **khung video** (Space Grotesk cho tiêu đề và hợp âm của preset "Bản in", D-51) thuộc thế giới video, do Render Core nạp; không dùng nó cho giao diện app.

### Named Rules
**The No-Giant-Type Rule.** Không có chữ khổng lồ làm trang trí; cỡ lớn nhất là 24 px và nó là một con số có nghĩa (vị trí nhạc).

**The Self-Hosted Rule.** CSP chỉ cho `font-src 'self'`: mọi phông được đóng gói trong repo, có giấy phép mở (OFL), không nạp từ CDN.

**The Long-String Rule.** Mọi chữ đi qua `locales/en.json` và `locales/vi.json`; bố cục phải chịu được chuỗi tiếng Việt dài hơn tiếng Anh mà không tràn, không cắt mất nghĩa (nút trong cột hẹp dùng `.btn-block`: xuống dòng thay vì tràn).

## Layout

Bố cục desktop (bản 1.1 chỉ desktop; điện thoại và máy tính bảng nhận `DeviceNotice`). Thanh trên một hàng cao 48 px; dưới nó là thẻ đang mở. Ba thẻ: **Dựng** (en Studio; một không gian làm việc, `#tab-build`, gộp thẻ Xem trước và Chỉnh sửa từ T-169, D-86 mục 7), **Thư viện**, **Cài đặt**.

| Vùng | Quy tắc |
| :--- | :--- |
| Thanh trên | Một hàng 48 px, kẻ dưới `line`: "DAW VISUALIZER" (in hoa, đậm, giãn 0,08 em) · kẻ dọc `line` · tên tệp đang mở (`text-muted`, tối đa 16 rem; chưa có dự án thì ghi "Chưa có dự án") · ba thẻ cao bằng thanh (đang mở: chữ đậm + gạch dưới 2 px `accent`) · bên phải: Hoàn tác/Làm lại/Lịch sử, `.seg` Cơ bản \| Nâng cao, "Mở tệp" (`.btn`), "Xuất video" (`.btn .btn-primary`: nền mực; chưa có dự án thì chỉ viền, mờ 40 %), theme sáng/tối, ngôn ngữ |
| Dựng, cột trái | 240 px (200–320; Ctrl+B; thu gọn còn `Rail`): "PHONG CÁCH VIDEO", khối "Áp cho", danh sách ảnh nhỏ Render Core vẽ (mục chọn đảo nền + vạch 4 px), lối "Xem thêm trong Thư viện →", ô thả "Thêm preset từ tệp" nét đứt, các nút cả bề rộng (`.btn .btn-block`) Dán preset, Chia sẻ thành preset…, Xuất bộ preset… Rê vào một ô thì xem thử ngay trên khung (nhãn đảo nền + viền nét đứt) |
| Dựng, giữa | Lưới ba cột (Phong cách video · sân khấu · Thuộc tính) × hai hàng (trên · Timeline). Trên khung: cảnh báo/Notices (MIDI thiếu, cần schema), dòng thông số + công cụ vẽ (`.seg` biểu tượng) + tỉ lệ; khung chọn, tay nắm và vẽ trực tiếp dùng được ở cả Cơ bản lẫn Nâng cao. **Timeline đóng**: thanh phát lớn (có sóng âm, rộng bằng khung), dải Cảnh rồi lưới track (`trackLayout.mode === 'grid'`). **Timeline mở**: thanh phát gọn một hàng dưới khung, không có dải Cảnh (Timeline đã có hàng Cảnh và làn Nhạc). Dấu cắt ở bốn góc khay (`Crop`), tắt được ở Cài đặt. Chưa có dự án: vùng thả tệp lớn, bảng MIDI/schema và thông báo nằm thế chỗ khung |
| Dựng, cột phải | "Thuộc tính" 336 px (272–560; Ctrl+Alt+B): ô tìm thiết lập, rồi khi chưa chọn widget: `01 Bài`, `02 Track` (mỗi track một dòng có mã vạch), tiếp `Vùng chọn`, Khung, Camera, Giọng, Tên nốt, Ảnh nền, Bắt dính (đánh số liền); chọn widget thì `01 Vị trí và kích thước`, `02 Thiết lập`… như cũ |
| Dựng, Timeline (D-64, D-69) | Ở đáy cột giữa (Ctrl+J). **Mặc định theo chế độ:** Cơ bản đóng, Nâng cao mở; mỗi chế độ nhớ bố cục riêng (`buildPanelsBasic` / `buildPanelsAdvanced`). Dưới 1024 px: xếp dọc (flex cột, mỗi khối `shrink-0`) sân khấu → Timeline (cao 24 rem) → Thuộc tính → Phong cách video, thanh chia ẩn; vùng sân khấu cao theo nội dung, lề ngang 20 px cho dấu cắt, khung lấy trần 75 % chiều cao cửa sổ (`useStageWidth` `stackedH`), không chừa dải trống dưới thanh phát. Bề rộng tối thiểu của trang 20 rem (thanh trên xuống dòng) |
| Timeline | Hai tầng (D-69): timeline lớp (mỗi lớp một hàng, mỗi khoảng hiển thị một thanh) và keyframe của một lớp. Làn Phase, làn Nhạc (mã vạch) đóng sẵn. Một vùng cuộn chung: cột lớp / cột cây **dính trái**, thước **dính trên**, hàng cao 24 px (timeline lớp: 24–64 px, mặc định 32); nhóm thuộc tính gấp được. Làn có lề trái 10 px để keyframe ở 0:00 không bị cắt. Thanh cuộn ngang riêng (`LaneScrollbar`, `components/LaneScroll.tsx`) chỉ nằm dưới phần làn, bắt đầu ở vạch cột cây; vùng cuộn chính chỉ cuộn dọc (`overflow-x: hidden`). Đã phóng to thì bánh xe trên làn đi ngang, Shift + bánh xe đi dọc, trên cột cây vẫn dọc (`laneWheel`) |
| Thư viện | Lưới 240 px · `minmax(0,1fr)` · 360 px: trái "DANH MỤC" (Tất cả và các loại có trong danh mục; số đếm căn phải, mục chọn đảo nền + vạch 4 px); giữa ô tìm, `.seg` lọc Tất cả / Đã cài / Có bản mới, `.seg` tỉ lệ khung (chỉ khi có scene), nhãn "Xem trên" + `.seg` Dự án mẫu / Dự án của tôi (xuống hàng khi hẹp) và lưới thẻ `repeat(auto-fill, minmax(14rem, 1fr))` khoảng cách 16 px; phải panel chi tiết (ảnh xem trước, bảng mã · tác giả · giấy phép · cỡ · SHA-256 đã kiểm, nút chính "Cài") |
| Cài đặt | Một cột 740 px căn giữa, bốn dấu cắt ở góc; các mục đánh số `01 Giao diện ứng dụng` (`.seg` ôm vừa nội dung, `w-fit`, không giãn hết cột, cho Sáng / Tối / Theo hệ thống và bốn bảng màu nhấn, liên kết «Mở DAW Visualizer 1.0»), `02 Sân khấu`, `03 Độ trễ thiết bị`, `04 Phiên làm việc`, ngăn bằng kẻ `line`; nút nguy hiểm (Xoá phiên đã lưu) có viền `danger` và biểu tượng |
| Màn khởi đầu (UI-DIRECTION 8.8) | Vùng thả tệp 740×370 viền nét đứt 1 px, dấu cắt ở bốn góc, hàng thông số phía trên (`Chưa có dự án` · đuôi tệp hỗ trợ), **dải mã vạch rỗng** (`.barcode-empty`: vạch 1 px mực 15 %, bước 4 px) ở đáy; thanh trên ghi "Chưa có dự án" ở ô tên tệp; "Xuất video" tắt hẳn (mờ 40 %); thẻ và `.seg` Cơ bản/Nâng cao **không** làm mờ vì vẫn bấm được (chữ mờ 40 % dưới AA, WCAG 1.4.3 chỉ miễn cho điều khiển bị tắt; thẻ không chọn vốn là `text-muted`), thẻ Dựng hiện vùng thả tệp lớn ở giữa. Lệch có chủ ý so với UI-DIRECTION 8.8 ("thẻ mờ"). Hộp "Bạn muốn bắt đầu thế nào?" dùng `ConfirmDialog` |
| Phân vùng | Kẻ mảnh 1 px (`line`), không thẻ có bóng; bo 0–2 px |

Cơ bản / Nâng cao (REQ-UI-13): công tắc ở thanh trên đổi cả giao diện; Nâng cao mở rộng bảng Thuộc tính **ngay tại chỗ** với cùng bố cục và mở sẵn Timeline; ở Cơ bản, Timeline đóng sẵn và mỗi mục có "Thêm tuỳ chọn" để mở phần nâng cao của riêng mục đó. Một thẻ Dựng chứa cả khung chọn và đường gióng, danh sách lớp, thuộc tính widget, timeline lẫn phần Bài/Track.

Bề rộng panel (mặc định, giới hạn kéo; `lib/panelLayout.ts`, profile `build`): cột trái 240 px (200–320), Thuộc tính 336 px (272–560), Timeline cao 220 px (140–2000, kẹp để sân khấu còn 180 px), cột cây Timeline 300 px (248–480); dải thu gọn 36 px. Nhịp khoảng cách theo bậc 4 px: lề ngang panel 16 px, khoảng giữa các dòng trong mục 10 px, hàng danh sách/cây 24 px, hàng nút 28 px (`.btn` `h-7`). Lưới dùng `minmax(0, 1fr)` để không tràn khung hẹp.

### Named Rules
**The Stage-First Rule.** Khung preview là vùng lớn nhất và sáng nhất màn hình ở thẻ Dựng; không vùng giao diện nào tranh chỗ với nó.

**The Stage-Keeps-Its-Floor Rule.** Ở thẻ Dựng, panel nhường chỗ trước sân khấu: khi cửa sổ hẹp hoặc thấp, cột lớn hơn co trước (không dưới giới hạn của nó) và Timeline thấp bớt, để sân khấu luôn còn tối thiểu 360 × 180 px (`STAGE_MIN`). Riêng bề rộng của chính khung xem trước (`STAGE_MIN_WIDTH` ở `lib/useStageWidth.ts`) có sàn 200 px để khung dọc 9:16 thu nhỏ được. Cỡ người dùng đã lưu không bị ghi đè.

## Elevation & Depth

Phẳng, không có bóng đổ, kính mờ, gradient hay phát sáng. Chiều sâu chỉ đến từ bậc tông nền (`bg` = `surface` → `surface-raised` cho ô nhập, menu, hover) và đường kẻ 1 px. Hộp thoại và menu nổi tách khỏi nền bằng viền `line-strong` 1 px (hộp thoại thêm lớp phủ `bg-page/60`), không bằng bóng.

Sân khấu có chiều sâu riêng theo kiểu bản in thử: khung video đặt trên khay `tray` (ở theme sáng, `#E4E4E1` với khung viền mực 1 px), **dấu cắt mảnh ở bốn góc**, **thông số kỹ thuật** (kích thước, tên phong cách) ở dòng trên khung. Lớp đóng khung này mặc định bật, tắt được trong Cài đặt (`ui.proofFrame`), và nằm ngoài canvas (không bao giờ vào video xuất).

### Named Rules
**The No-Shadow-Card Rule.** Không có thẻ nổi có bóng, không gradient. Vùng tách nhau bằng đường kẻ `line`, không bằng hộp; thẻ preset ở Thư viện chỉ có viền `line` 1 px.

**The Instant-State Rule.** Đổi trạng thái tức thì: `.btn` và `.seg-btn` là `transition-none`; chọn, bật, hover không dùng easing mềm. Giảm chuyển động (`prefers-reduced-motion`) đưa mọi thời gian chuyển về 0.

## Shapes

Hình khối phẳng, vuông vức như bảng dữ liệu. Thang bo góc (`tailwind.config.js`): `none` 0 · `sm` 1 px · mặc định/`md`/`lg` 2 px; ô nhập (`.field`), nút ghost và menu dùng 2 px, nút bật/tắt nhỏ `.tog` và keyframe vuông 1 px; **nút (`.btn`, `.btn-primary`), ô của `.seg`, hộp thoại và thẻ preset không bo (0 px)**. Chấm báo và ô màu (track, ô màu cạnh ô chọn) **vuông**; ô tick và nút radio vẽ lại vuông 14 px (tick: nền mực, dấu ✓ màu nền; radio: chấm vuông mực). Chỉ giữ tròn khi hình dạng mang nghĩa: keyframe "cong mượt", tay nắm kéo trên bộ chọn màu và đồ thị/lớp vẽ. Đường kẻ phân vùng 1 px. Thanh trượt kiểu fader phẳng (rãnh 3 px, núm 10×14 px bo 2 px). Khung preview giữ cạnh vuông của khung hình video.

Thanh trượt luôn đi kèm ô số căn phải (REQ-UI-15, D-49): không thuộc tính nào chỉ chỉnh được bằng chuột.

Hình dạng keyframe mang nghĩa (thoi = đều, vuông = giữ rồi nhảy, tròn = cong mượt; xem Timeline).

### Named Rules
**The 24-Pixel Hit Rule.** Mọi điều khiển bấm được có vùng nhận bấm tối thiểu 24 × 24 px (`--hit` trong `index.css`, WCAG 2.5.8 AA), dù phần nhìn thấy nhỏ hơn (ô màu 14 px, thanh trượt 16 px, nút ghost 20 px). Nới bằng vùng vô hình, không bằng chỗ chiếm trong bố cục: lớp `.hit`, `.btn-ghost`, `.tog` dùng `::after` căn giữa; ô nhập chữ/số, thanh trượt và ô màu (không có `::after`) dùng `--hit` làm chiều cao tối thiểu, hoặc padding trừ lề âm để phần nhìn thấy giữ nguyên. Điều khiển mới phải qua quy tắc này, không tự đặt cỡ riêng. Hai điểm cần biết: ô nhập số cao 24 px thay vì 22 px (khung nhìn thấy được); ô đánh dấu gốc 13 px luôn nằm trong `<label>` bấm được cả dòng, nên vùng bấm thật là cả dòng đó.

## Components

Mọi component dùng token màu qua lớp Tailwind (`bg-surface`, `text-muted`, `border-control`…), không màu cứng. Trạng thái chung: hover viền `line-strong` hoặc nền `surface-raised` (không làm nhạt nền), focus vòng 2 px `focus` lệch 2 px (quy tắc chung trong `index.css`), tắt `opacity` 40–60 % kèm con trỏ cấm.

### Dòng thông số và nút ↺ (2026-12-02)
Mọi dòng thông số là lưới `nhãn | ↺ 1,5rem | ô` (lớp `reset-left`): nút ↺ (`ResetButton`, lớp `reset-slot`) luôn ở cột 2 ngay trước ô và **luôn hiện**: mờ 30 %, vô hiệu và ẩn khỏi trình đọc màn hình khi giá trị đang là bộ dựng sẵn; sáng màu mực khi đã đổi; ô số/ô chọn sát mép phải nên thẳng hàng với mọi dòng khác, không còn dải trống ở mép phải. Nút nốt nhạc (Gắn nhạc nhanh) nằm cuối cột nhãn, ngay trước ↺. Nút hành động khác của dòng (⋯ của Kiểu chữ) cũng dùng cột 2. Thanh cuộn: mảnh 6 px, vuông, màu mực 35 % (hover 60 %), rãnh trong suốt, không màu nhấn. Menu thả xuống của ♪ dựng vào `document.body` và đặt theo cửa sổ (`useMenuPlacement` `fixed`): không bị bảng hẹp cắt, không nằm dưới khung xem trước.

### Ô hành động "lấy từ lớp khác" (`SpectrumPathPicker`, T-53, 2026-12-03)
Một dòng `nhãn | ô chọn 9,5rem` đặt ngay dưới mục Thiết lập (như trình chỉnh chuyển động nốt của Piano Roll), **không có ↺** vì là hành động chứ không phải giá trị: mục đầu "Chọn lớp Hình…" rỗng, chọn một lớp là áp ngay (một bước hoàn tác) rồi ô về mục đầu. Không có lớp dùng được thì ô chọn tắt và một dòng `text-xs text-muted` báo tình huống (không viết hướng dẫn). Dùng `Select` sẵn có, không màu nhấn.

### Nút
- **Nút** (`.btn`): cao 28 px, viền `line-control` 1 px, nền trong suốt, chữ `text` 11 px, đệm ngang 10 px, **không bo góc**; hover viền `line-strong`; tắt mờ 40 %. Nút cả bề rộng trong cột hẹp (`.btn-block`, cột Phong cách video): xuống dòng được, căn giữa, `h-auto min-h-7`.
- **Nút chính** (`.btn .btn-primary`: "Xuất video", "Cài", nút xác nhận hộp thoại, "Bắt đầu xuất"): **nền mực** (`bg-fg`, chữ `text-page`, đậm), viền cùng mực; hover là vòng `line-strong` 1 px cách nút 2 px, không làm nhạt nền. Tắt: chỉ viền `line-control`, nền trong suốt, chữ thường. Mỗi hộp thoại và mỗi cột chi tiết chỉ có **một** nút chính. Nút chính **không** dùng nền `accent`.
- **Nút ghost** (`.btn-ghost`): chữ `text-muted` 11 px, hover nền `surface-raised` + chữ `text` (đổi tức thì); vùng bấm 24 px.
- **Nút bật/tắt dạng biểu tượng** (`.btn-toggle`): bật = đảo nền + chấm 4 px màu chữ dưới biểu tượng.
- **Nút Gắn nhạc nhanh** (`QuickMusic`): biểu tượng nét nốt nhạc `MusicNote` 14 px (`Icons.tsx`, không dùng ký tự ♪); đang gắn nhạc = đảo nền.
- **Nút chọn chia đoạn** (`.seg` / `.seg-btn`, vai trò radio): các ô liền viền `line-control` 1 px, ngăn bằng kẻ dọc; ô thường chữ `text-muted`; **ô đang chọn đảo nền** (nền `text`, chữ `bg`, đậm), hover không đổi diện mạo ô đang chọn. Dùng cho Cơ bản/Nâng cao, tỉ lệ khung, Danh sách/Lưới, lọc Thư viện, Sáng/Tối, bảng màu nhấn, Cả bài/Một đoạn. Màu trung tính, không màu nhấn. Tối đa 4 ô, nhãn không xuống dòng; lựa chọn của Thiết lập widget dùng `OptionField` (tự đổi sang ô thả xuống, xem Ô nhập).
- **Nút bật/tắt nhỏ** (`.tog`, 24 px, `rounded-sm`): bật = **đảo nền** (nền `text`, chữ/biểu tượng `bg`, đậm) (mắt, S, khoá, lọc Timeline, "vừa cả bài"); đừng thêm lớp màu chữ (`text-fg`) theo trạng thái bật vì nó đè chữ màu nền; tắt, hover nền `surface-raised`. **Ngoại lệ có chủ ý:** đồng hồ animate và ◆ tại vạch phát trên Timeline *không* dùng kiểu bật này (quá nặng khi lặp mỗi dòng): bật = biểu tượng `text` (tắt: `text-faint`), ◆ tô kín khi có keyframe tại vạch phát.
- **Nút Phát / Lặp** (thanh phát): nút Phát nền mực, biểu tượng màu nền; Lặp bật = đảo nền + chấm `accent` 4 px ở góc trên phải (`.tp-loop`).
- **Phản hồi hover của mọi điều khiển bấm được:** nút phụ trong hộp thoại và tên track có nền `surface-raised`; ô màu 14 px (`.color-swatch`) hiện vòng `line-strong`; ô tick/radio gốc (tô mực, `accent-color: text`) nằm trong `<label>` bấm được cả dòng hiện viền `line-strong` quanh ô khi rê vào dòng; `<select>` hover viền `line-strong`. Ngoại lệ có chủ ý: ô/nút đang chọn giữ nguyên diện mạo, mục menu đang có focus đã tô nền sẵn.

### Thanh trên (`App.tsx`)
Hàng 48 px đã tả ở Layout. Thẻ là `role="tab"` cao bằng thanh: chữ `text-muted`, đang mở chữ `text` đậm + gạch dưới 2 px `accent` (vai trò "thẻ đang mở"). Khi chưa có dự án, nút Xuất video chỉ viền, độ đục 40 % (tắt); thẻ giữ màu thường vì vẫn bấm được (AA).

### Thanh phát (`Transport.tsx`, UI-DIRECTION 8.7 mục 4)
Một hàng (`.tp-row`, tối thiểu 36 px; dưới 30 rem thời gian xuống hàng hai, ngưỡng `TRANSPORT_WRAP`): năm nút 32 px viền `line-control` (về đầu, lùi một ô nhịp, **Phát** nền mực, tiến một ô nhịp, **Lặp**); vị trí nhạc `036.2.1` 24 px đậm, số đều (ô gõ được `transport-pos`); thời gian `0:57.750 / 2:45.875` 12 px `text-muted`; **thanh tua cao 56 px** viền 1 px chứa mã vạch cả bài với đường sin mảnh ở dải giữa 40 % (`sine` + `envelope`, chỉ khi đã nạp âm thanh, D-86; nét 1 px cùng màu vạch, khoét rãnh 3 px qua vạch để không chìm ở chỗ nốt dày), phần đã phát `accent`, đầu phát là vạch mực kèm mũi tên nhỏ (`.tp-head`), nhãn đoạn bài theo marker. Ô trượt gốc (`.tp-range`) phủ kín thanh và trong suốt để nhận chuột, chạm và phím; focus bàn phím = viền `focus` 2 px quanh thanh. Khi Timeline mở, thanh phát gọn một hàng dưới khung (nút · vị trí nhạc 16 px đậm, lớn hơn thời gian 12 px · thời gian · thanh tua mã vạch 20 px, có sin ở dải giữa 70 % khi đã nạp âm thanh · thời lượng · lặp). Vị trí nhạc và thời gian là **ô tua** (`SeekField` trong `Transport.tsx`): trông như chữ (viền trong suốt, hover viền `control`, focus viền `focus` + nền `raised`), rộng theo số ký tự (`ch`), lỗi = viền `danger`; chưa gõ thì vẫn chạy theo đồng hồ và rời ô không tua.

### Mã vạch nốt (`Barcode`, `PlayingBarcode`; T-160 (c), D-82)
Nét riêng của hướng Datamatics: nhịp đánh nốt vẽ thành vạch dọc 1 px, cao theo mật độ (thang log, `lib/barcode.ts`). Dùng `<Barcode ast trackId? shown? shownKey? played? height dim sine />` (một track hoặc cả bài, track ẩn không góp vào mã vạch cả bài) hoặc `<PlayingBarcode playback …/>` để chỉ nó vẽ lại mỗi khung phát. Canvas 2D hai lớp: tĩnh (mực = token `text`) và phủ cắt theo `played` (`accent`); đọc token qua `getComputedStyle`, tự vẽ lại khi `<html>` đổi `data-theme`/`data-palette`. `dim` mờ 30 % khi track/làn khác đang chọn; `sine` thêm đường sin mảnh của thanh tua, nhưng chỉ vẽ khi có `envelope?: ArrayLike<number>` (0..1, đã căn theo khoảng thời gian của mã vạch; Transport tính bằng `envelopeForSpan` từ đỉnh sóng âm, dời theo offset). Chưa nạp âm thanh = không có sin, không bao giờ lấy mật độ nốt thay (D-86). Thuộc tính `data-sine="on|off"` trên gốc để test. `aria-hidden`, không nhận focus: số nốt phải có ở dạng chữ cạnh nó. Đã gắn vào: thanh tua, dòng track của Xem trước (cao 8 px, dưới tên), làn Nhạc của Timeline lớp (cao hàng − 8 px). **Dấu vân tay preset** ở Thư viện (`Fingerprint`, SVG `viewBox="0 0 192 22"`, cao 18 px, màu `text`, sinh từ SHA-256, mờ 30 % khi bị thu hồi) cùng ngôn ngữ nhưng là SVG tĩnh. **Dải mã vạch rỗng** của màn khởi đầu: `.barcode-empty` (CSS thuần, vạch 1 px mực 15 %, bước 4 px), có nhãn "chưa có nốt". Đo 500.000 nốt: gom 7,9 ms, vẽ 2,5 ms (UI-DIRECTION 8.7).

### Mục đang chọn: đảo nền hoặc vạch 4 px
Một danh sách chọn một (phong cách video ở cột trái Xem trước, danh mục Thư viện) báo mục đang chọn bằng **đảo nền** (`bg-fg text-page`, chữ đậm) cộng **vạch `accent` 4 px** sát mép trái (`w-1`, `absolute inset-y-0 left-0`); hàng lớp ở cột tên của Timeline lớp cũng đảo nền + vạch 4 px (lớp `row-inv`: nút `.tog`, tay nắm, biểu tượng precomp trong hàng chuyển màu nền để còn thấy; nút đang bật đảo ngược lần nữa thành nền `bg`); mẫu trong hộp Chữ dùng vạch 4 px trên nền sẵn có (`border-l-4`). Thẻ lưới (thẻ preset ở Thư viện) đang chọn: viền `accent` 2 px (`outline-2`) thay viền `line`. Tiêu điểm bàn phím vẫn là vòng `focus` 2 px, không lẫn với chọn.

### Cột Phong cách video (`VideoStyles.tsx`)
Khối **Áp cho** (T-168, D-86) ngay dưới tiêu đề, kẻ `line` bên dưới: nhãn `text-muted` 12 px "Áp cho", dưới là tên đích 14 px đậm (+ khoảng giây `tabular-nums` `text-muted` 12 px) hoặc "Cả bài (n cảnh)"; khi có đích thì hai liên kết gạch chân 12 px "Áp cho cả bài" và "Quay về preset trước (tên)" (không nút, không hộp). Rê chuột/tiêu điểm vào một ô là xem thử trên sân khấu: nhãn đảo nền ở góc trên trái khung + viền nét đứt 1 px màu chữ, nằm ngoài video xuất. Áp cho cả bài từ 2 cảnh trở lên hỏi bằng `ConfirmDialog`.
Tiêu đề `PHONG CÁCH VIDEO` + nút thu gọn; danh sách `role="radio"` gồm preset dựng sẵn và preset của tôi, mỗi mục là ảnh nhỏ Render Core vẽ (cắt quanh vạch phát, phóng ~2 lần; khung viền `line-strong`) và tên 12 px; mục đang chọn đảo nền + vạch 4 px (xem trên). Dưới danh sách, kẻ `line`, lối "Xem thêm trong Thư viện →" (gạch chân), ô thả "Thêm preset từ tệp" (nét đứt, `+` và nhãn `text-muted`), rồi ba nút `.btn .btn-block`. Bộ kiểu nốt dựng sẵn là chọn ở mục Thiết lập của inspector, không ở cột này.

### Thư viện (`LibraryPanel.tsx`, T-25)
Ba cột (xem Layout). **Danh mục**: tiêu đề in hoa 12 px, các mục cao 32 px `text-sm` có số đếm căn phải (đảo nền + vạch 4 px khi chọn), dòng chân "Danh mục đã kiểm · 13 mục" `text-muted` 11 px. **Thẻ preset**: viền `line` 1 px, không bo, không bóng; từ trên xuống ảnh xem trước 16:9 (`EntryThumb`: khay `bg-tray` viền `line`, ảnh `object-contain`, ảnh nền `object-cover`, phông vẽ chữ mẫu `Aa Bb Cc 0123` bằng chính phông; dựng lười khi thẻ vào khung nhìn, ô trống giữ chỗ trong lúc chờ, không dựng được thì "Chưa có ảnh xem trước" `text-muted`) · dấu vân tay mã vạch (`Fingerprint`) · mã danh mục (`NS-001`, `VS-001`) `text-muted` kèm **nhãn mức tin cậy** (`TrustBadge`: chữ in hoa 10 px giãn 0,06 em trong viền 1 px cao 16 px, không màu nhấn; Chính thức viền mực chữ đậm, Đã duyệt viền `line-control`, Cộng đồng viền `line` chữ `text-muted`; giải thích ở `title`) và giấy phép căn phải · tên 12 px đậm · tác giả và loại · chân thẻ: cỡ tệp và nút `.btn` cao 24 px ("Áp vào dự án", "Cài"). Thẻ sai băm hoặc bị thu hồi mờ vân tay và báo trạng thái bằng chữ + biểu tượng. **Chi tiết**: tên 12 px đậm in hoa, loại + nhãn mức tin cậy, ảnh xem trước lớn (cùng `EntryThumb` trên khay đệm 12 px), bảng `<dl>` kẻ `line` giữa các dòng (Mã, Mức tin cậy, Người duyệt khi có, Tác giả, Giấy phép, Khung khi có, Cỡ, SHA-256 rút gọn kèm "✓ đã kiểm"), hàng nút `.btn .btn-primary` cao 32 px (Cài / Áp dụng) và nút `.btn` (Gỡ, Đặt làm ảnh nền). Nút cần dự án đang mở (áp kiểu nốt/hạt/chuyển động nốt, cài phông/ảnh nền) bị tắt khi chưa mở, lý do ở `title`.

### Dòng track (`TrackPanel.tsx`)
Mỗi track một dòng: tay nắm kéo 6 chấm · ô màu vuông 14 px (`ColorField` `swatch`; màu track là dữ liệu của người dùng, không phải màu nhấn) · mũi tên mở · tên 12 px · mắt · `S` · số nốt căn phải số đều ("3.147 nốt"); ngay dưới là **mã vạch của track** cao 8 px. Khi một track đang mở, mã vạch các track khác mờ 30 % (`dim`). Dòng "Tất cả track" ở đầu danh sách: mắt, S, tổng số nốt.

### Hộp thoại
Mọi hộp thoại (Xuất, Chữ, Photoshop, xem trước gói preset, xác nhận, hộp "Bạn muốn bắt đầu thế nào?") và các biểu mẫu nội tuyến (Chia sẻ preset, chọn xung đột khi nhập bộ preset) theo mẫu `ConfirmDialog`. Lớp phủ `bg-page/60`; hộp `border border-line-strong bg-page`, **không bo góc, không bóng, không gradient**, đệm 20 px. Tiêu đề hộp `text-sm font-bold` (12 px); tiêu đề nhóm `text-xs font-bold uppercase tracking-[0.08em]`. Mỗi hộp có một nút chính duy nhất `btn btn-primary` (nền mực); nút khác `btn`; nút đóng dùng `.tog`. Ảnh thu nhỏ hoặc khung video trong hộp: viền `border-line-strong` 1 px trên nền khay `bg-tray`. Lỗi, cảnh báo luôn kèm biểu tượng trạng thái. Vùng bấm ≥ 24 px. Tiêu điểm vào nút an toàn (Huỷ); vòng focus 2 px là vai trò `focus` (đỏ ở bảng mặc định).

### Menu và bảng nổi
Menu Thêm, Lịch sử, menu ⋯ của kiểu chữ, `ColorField`, `CompactGroup`, thư viện easing: nền `surface`, viền `line-strong` (`line-control` ở thư viện easing), **không bóng**; mục menu hover/focus nền `surface-raised`. Menu Thêm: mỗi mục có ô ảnh xem trước 80×45 (`aspect-video`, viền `line`) bên trái tên; ảnh vẽ lười bằng Render Core, ô trống giữ chỗ trong lúc chờ (Bản nhạc vẽ vài ô nhịp mẫu bằng VexFlow nạp lười; Ảnh vẽ biểu tượng khung ảnh, `drawImageIconPreview`, không dùng ảnh của ai). Dựng bằng portal và `useMenuPlacement` để không bị vùng cuộn cắt và luôn nằm trong khung nhìn.

### Menu chuột phải cho lớp (`LayerMenu`, T-138)
Mở tại con trỏ bằng chuột phải (macOS cả Ctrl+bấm), phím Menu hoặc Shift+F10, ở tên và thanh lớp trên Timeline và trên widget của khung video; chỗ không phải lớp giữ menu của trình duyệt. Theo mẫu menu trên (portal + `useMenuPlacement` `fixed`, neo là điểm bấm): nền `surface`, viền `line-strong`, vuông, không bóng, rộng 16rem, cuộn khi thấp. Mỗi mục cao ≥ `--hit`, chữ `text-xs`, phím tắt 11 px `text-muted` căn phải; nhóm cách nhau bằng vạch `line`. Mục không áp dụng **không bị bỏ**: `aria-disabled`, chữ `text-faint`, vẫn nhận tiêu điểm; **Chuyển thành Ô chữ** không chuyển được thì thêm một dòng lý do 11 px `text-muted`. Tiêu điểm vào mục dùng được đầu tiên; ↑/↓ (vòng), Home/End, Enter; Esc và Tab đóng, trả tiêu điểm; bấm ra ngoài đóng mà không giành tiêu điểm. Không có biểu tượng, không menu con.

### Hộp tự dựng chuyển động nốt (`NoteTransitionEditor`)
Hộp viền `line` bo 2 px trong mục Thiết lập của Piano Roll, chỉ hiện khi chọn Tuỳ chỉnh: khung xem trước (canvas 240×64, nền `surface-raised`, nốt tô màu mực `text`), rồi bốn `fieldset` pha (tiêu đề 12 px đậm 500, đường kẻ `line` phân cách), mỗi pha lưới 2 cột gồm `NumberField` và `Select` dùng chung; không có màu hay cỡ riêng. Xem trước đứng yên khi hệ thống bật giảm chuyển động.

### Thanh công cụ vẽ và lớp vẽ (`DrawToolbar`, `DrawLayer`, T-135)
- **Thanh công cụ** ở dòng thông số trên khung, trước bộ chọn tỉ lệ: một `.seg` vai trò radio gồm năm nút chỉ biểu tượng 14 px (Chọn, Bút, Cọ, Chữ nhật, Elip), tên và phím tắt ở `title`/`aria-label`; đang dùng công cụ vẽ thì thêm `ColorField` kiểu `compact` cho màu nét, màu tô, `NumberField` rộng 64 px cho độ dày, và nút ghost **Lớp mới** khi nét sẽ thêm vào lớp đang chọn. Không màu nhấn (One Signal).
- **Lớp vẽ** là SVG phủ khung theo toạ độ thiết kế như `EditorOverlay`, không vào video. Mọi nét phụ (khung kéo, đường nối tới con trỏ, đường của lớp đang sửa điểm, tay nắm) dùng token `guide`; nét đang vẽ xem trước bằng chính màu và độ dày sẽ lưu. Điểm neo vuông 8 px, tay nắm tròn 8 px, nền trắng viền `guide` (như tay nắm co giãn); điểm đang chọn tô `guide`.

### Nhóm thu gọn (`CompactGroup`) và thẻ báo thiết bị (`DeviceNotice`)
`CompactGroup` bọc thanh công cụ và bộ chọn tỉ lệ ở đầu sân khấu của thẻ Dựng. Dòng đó rộng dưới 560 px (`useElementWidth`) thì mỗi nhóm chỉ còn một nút tóm tắt (công cụ hoặc tỉ lệ đang chọn, thêm ▾); rê chuột, focus bàn phím hoặc bấm thì bung bảng nổi đè lên trên (nền đặc, viền `line-strong`, không bóng, không đẩy bố cục), Esc đóng và trả focus, chọn một mục thì đóng. Dùng `aria-haspopup`/`aria-expanded`. Khi chuột đang rê trên nhóm (kể cả chạm: trình duyệt phát `mouseenter` trước `click`), bấm nút tóm tắt **không** đóng bảng vừa bung; bàn phím vẫn bật/tắt như cũ. `DeviceNotice`: thẻ nổi ở đầu màn hình cho điện thoại và máy tính bảng, kiểu cảnh báo như Notices (viền `warning/60`, tô `warning/10` trên nền đặc, biểu tượng `StatusIcon`), nút × đóng, nhớ trong `sessionStorage`.

### Thẻ biểu thức đã tắt (`LiveCanvas` trong `Stage.tsx`, T-30)
Dải ngang ở mép trên khung video (bên trong khung `figure`, ngoài video xuất), `role="status"`: nền đặc `surface`, viền dưới `warning/60`, `StatusIcon` cảnh báo, một câu ngắn có số lượng và nút `btn-ghost` **Bật lại**. Chỉ hiện khi ít nhất một biểu thức lỗi đã bị tắt trong phiên (`lib/exprGuard.ts`); không đóng được vì nút Bật lại là lối ra duy nhất. Cùng chỗ với dải `frame-timeout` (đáy khung), không chồng nhau.

### Ô nhập
- **Ô số** (`NumberField`): nền `surface-raised`, viền `line-control`, chữ số đều căn phải, cao 24 px; kéo trên ô để đổi (Shift ×10, Alt ×0,1), gõ phép tính/đơn vị; lỗi hiện chữ + biểu tượng, viền `danger`.
- **Ô cao độ** (`PitchField`, T-129): chính là `NumberField` với `format`/`parse` riêng: lưu số MIDI 0–127 nhưng hiện và nhận tên nốt (`C#3`), kéo theo nửa cung; dùng mẫu này cho mọi ô số cần hiện giá trị bằng chữ.
- **Ô thời gian** (`TimeField`): cùng dáng, `m:ss.mmm`, có trạng thái tắt.
- **Ô chọn** (`Select`): lớp `.field`, mũi tên vẽ bằng SVG.
- **Ô lựa chọn** (`OptionField`, quy tắc thuần ở `lib/optionLayout.ts`, 2026-12-03): mọi lựa chọn của Thiết lập widget đi qua component này, không tự dựng `.seg`/`Select` riêng. **The Short-Option Rule:** nhãn lựa chọn chỉ 1–2 từ ("Bokeh", "Sao 4 cánh", "Không"); phần giải thích là khoá i18n riêng (`web.ws.hint.<tiền tố><giá trị>`), hiện thành **một dòng `text-xs` (11 px) `text-muted` ngay dưới ô** cho lựa chọn đang chọn (`aria-describedby`), và là `title` của từng lựa chọn khi rê chuột; lựa chọn không cần giải thích thì không có dòng. **The Auto-Select Rule:** nhóm nút (`.seg`) có **hơn 4 lựa chọn**, hoặc đo thấy không vừa bề ngang (số ô × ô rộng nhất, chữ không xuống dòng; đo trong `useLayoutEffect` trước khi vẽ và lại khi hàng đổi cỡ qua `ResizeObserver`), tự đổi sang `Select`; ô thả xuống có lựa chọn dài hơn ô cạnh nhãn (9,5 rem) thì **nhãn lên trên, ô chiếm cả hàng** thay vì cắt chữ. Ô của nhóm nút không bao giờ xuống dòng (`whitespace-nowrap`). Không dùng biểu tượng/hình thay chữ cho lựa chọn.
- **Cỡ khung** (`FrameSizeFields`, mục Cỡ khung ở Nâng cao): dòng `Select` Cỡ (mục "Tuỳ chỉnh" tự hiện khi không khớp preset), hai `NumberField` Rộng/Cao cùng lưới 4,5rem, dòng cuối là ô tick Khoá tỉ lệ · tỉ lệ rút gọn · nút `.tog` ⇄. Khoá tỉ lệ chỉ ở giao diện.
- **Ô màu** (`ColorField`, T-49): thay mọi `<input type="color">`. Ô vuông 24 px viền `line-control`, màu phủ trên nền ô cờ để thấy alpha; mở bảng nổi (portal, `surface-raised`, viền `line-strong`) gồm vùng độ bão hoà/độ sáng, thanh sắc màu, thanh alpha (chỉ khi ô nhận alpha), ô nhập mã (HEX 3/4/6/8, rgb, hsl, hsv, oklch, tên CSS), công tắc HEX/RGB/HSL/HSV (`.seg`), sao chép, hút màu (chỉ khi trình duyệt có EyeDropper) và 12 màu gần đây. Màu ra luôn `#rrggbb` hoặc `#rrggbbaa`; một lần kéo là một bước hoàn tác. Bàn phím: ←/→/↑/↓ trên vùng màu và thanh (Shift ×10), Esc đóng và trả tiêu điểm. Mã sai: chữ lỗi + biểu tượng, viền `danger`. Mã hex trên ô không bị cắt (`break-all`, xuống dòng nếu chật); dòng màu ở Thiết lập widget và hộp Chữ dùng cột ô 7 rem (`colorRow`) thay 4,5 rem của ô số để `#RRGGBB` hiện đủ.
- **Bảng màu** (`PalettePanel`, đầu mục Track): dán danh sách, mở tệp `.gpl`/JSON/biến CSS, hoặc lấy màu track hiện tại; sửa từng ô bằng `ColorField`, lưu theo tên (localStorage), "Áp lần lượt cho track" là một bước hoàn tác.

### Mục inspector (`InspectorSection`)
Tiêu đề là một nút gấp/mở: mũi tên 12 px `text-faint` (xoay 90° khi mở) · số mục `01` `text-muted` · tên **12 px đậm in hoa giãn 0,08 em**, xuống dòng được (`Inspector.tsx`). Gấp thì thân mục không vẽ; trạng thái nhớ theo id (`lib/sectionState.ts`), dùng chung Xem trước và Editor. Ngăn bằng kẻ `line` 1 px dưới mỗi mục. Nút "Thêm tuỳ chọn" `text-muted` ở mép phải tiêu đề mục (Cơ bản); chấm 6 px `line-strong` báo mục có chỉnh sửa khi đang gấp phần nâng cao.

### Gập chi tiết mục Bài và nút Đặt lại cả widget 

Nâng cao: mục **Bài** gập phần thân thành một `details` + `.disclosure` (`SongFold.tsx`), dòng tóm tắt `text-xs` cắt bằng `truncate` (tên tệp âm thanh, độ lệch khi khác 0); đang tìm thiết lập thì tự mở. Cơ bản không gập. **Đặt lại cả widget** là `btn-ghost` có `RotateReset` ở cuối mục Thiết lập (không hộp thoại xác nhận vì hoàn tác được: Ctrl+Z một bước); tắt khi widget đã ở mặc định hoặc lớp khoá, ẩn khi đang tìm thiết lập.

### Chuyển thành Ô chữ (mục Sắp xếp, `Editor.tsx`, T-138 phần 2)

Chỉ hiện với lớp chữ cũ (`canOfferToTextBox`): một `.btn` (`btn-ghost` có viền `line`) rộng hết cột, dưới hàng bốn nút sắp xếp. Chuyển được: chú thích khi rê kể phần không giữ được. Không chuyển được: nút tắt và một dòng lý do `text-xs text-muted` ngay dưới (nối bằng `aria-describedby`), vì nút tắt không hiện chú thích khi rê ở mọi trình duyệt. Kiểu theo dòng của Ô chữ không có component riêng: các dòng là mục **Dòng n** trong ô chọn chỗ chữ của mục Chữ (`TextPanel`).

### Nhân bản và vệt (`CloneSection`, T-164, 0.17.0)

Mục inspector riêng của lớp, **chỉ ở Nâng cao**, đứng sau mục Hiệu ứng. Hai ô tick ("Nhân bản lớp", "Vệt") bật/tắt từng phần; bật thì các dòng thông số hiện ngay dưới ô tick. Mọi dòng số dùng lưới `nhãn | ↺ | ô` như mục Hiệu ứng, ô số nào animate được có nút ♪ (`QuickMusicButton`) cuối cột nhãn; số bản, số cột/hàng, số vệt và số ngẫu nhiên là số nguyên, không có ♪. Kiểu xếp (Lưới/Vòng/Hàng) là `OptionField` dạng nhóm nút; Thứ tự trễ là `OptionField` thả xuống. Lớp đang làm mặt nạ hoặc hạt xuất phát từ nốt: một dòng `text-xs text-muted` báo tình huống và mọi ô tắt. Vượt trần 256 lần vẽ thêm: một dòng báo cùng kiểu, không chặn.

### Nhóm thiết lập (`FieldSection` trong `WidgetSettings.tsx`, D-71)

Tiêu đề con trong mục Thiết lập: kẻ `line` 1 px phía trên, chữ 12 px `font-medium` `fg`, mũi tên gấp như `InspectorSection` (nhớ theo `<loại widget>.<nhóm>` bằng `sectionState`). Điều khiển của cả nhóm đứng bên phải tiêu đề: ô tick (bool) hoặc `Select` gọn rộng theo lựa chọn dài nhất (không cắt chữ; tên nhóm xuống dòng nếu chật; danh sách có giá trị Tắt), kèm ↺. Nhóm tắt hoặc không còn ô hiện: chỉ còn dòng tiêu đề, không mũi tên. Khai báo ở `WIDGET_SECTIONS` (`lib/widgetFields.ts`); Timeline keyframe dùng cùng nhóm.

### Đổi track theo đoạn (`TrackRangesEditor` trong `WidgetSettings.tsx`, T-52)

Dưới mục Track (chỉ ở Nâng cao): mỗi đoạn là một khung viền `line` 1 px, không bóng, đệm 8 px; hàng đầu hai ô `TimeField` (Từ, Đến; trống = hết bài) và nút × vùng bấm 24 px; hàng sau là các nút tên track bật/tắt (`aria-pressed`, bật là tô đặc (hiện bằng nền `accent`, lệch khỏi The One Red, Five Roles Rule: chưa sửa)). Cuối danh sách: dòng báo chồng nhau (chữ `muted`) và nút Thêm đoạn dạng chữ có dấu +. Không màu mới.

### Tìm thiết lập (`SettingsSearchBox`, `SearchEmpty`, T-60)
Một dải ngay dưới thanh tiêu đề của inspector Xem trước và bảng Thuộc tính Editor: kẻ `line` dưới, lề ngang 16 px, ô `.field` cao 24 px chữ 12 px. Câu tìm ở `SettingsSearchContext` (App giữ, không lưu). Khi đang tìm: `InspectorSection` mở thân (không đổi trạng thái gấp đã nhớ), ẩn cả mục (`hidden`) nếu tên mục và chữ trong thân không khớp, ẩn nút "Thêm tuỳ chọn"; tên mục khớp thì giữ cả mục. Mục Thiết lập widget lọc từng ô theo nhãn của `WIDGET_FIELDS`. Không tô màu nhấn cho kết quả (One Signal); không có gì khớp thì một dòng `text-muted` cuối bảng. So khớp bỏ dấu, không phân biệt hoa/thường (`lib/settingsSearch.ts`).

### Hộp chọn chế độ lần đầu (T-60)
Dùng lại `ConfirmDialog` (testId `mode-choice`): nút Huỷ = **Tôi mới dùng** (Cơ bản, nhận tiêu điểm, Esc), nút chính = **Tôi đã quen phần mềm dựng hình** (Nâng cao). Không hiện khi `?agent=1`.

### Hộp thoại Xuất: kích thước tuỳ ý, đoạn, lớp (T-09, T-55)
Cùng lưới nhãn 7 rem · ô của hộp thoại. Tuỳ chỉnh: hai `NumberField` Rộng × Cao + ô tick "Giữ tỉ lệ khung video". Đoạn xuất: `.seg` Cả bài / Một đoạn, rồi hai `TimeField` Bắt đầu → Kết thúc. Lớp: `<details>` "Lớp (n/N)" với danh sách ô tick (cao tối đa 10 rem, cuộn); mỗi dòng là nút `role="checkbox"` vẽ ô tick vuông 14 px như danh sách track của Thiết lập widget, nhấn rồi kéo qua nhiều dòng để bật/tắt cùng lúc (`lib/paintDrag.ts`, `data-paint="xlayer"`; bàn phím Space/Enter vẫn đảo từng dòng). Liên kết "Chọn tất cả": bấm được thì chữ `text` gạch dưới; đã chọn hết thì tắt, chữ `text-muted` không gạch, **không** mờ bằng `opacity` (chữ mờ 40 % dưới AA). Lỗi chặn xuất (`text-danger`, `role=alert`) nằm trên ghi chú (`text-warning`); dòng Tên tệp `text-muted`, ngắt được ở mọi ký tự.

### Thanh chia panel (`Splitter`)
Vô hình khi nghỉ (đường kẻ `line` của panel là đủ); vùng bấm 8 px; rê hoặc đang kéo hiện vạch `line-strong` 2 px, focus bàn phím hiện vạch `focus`. `role="separator"` có `aria-valuenow/min/max`; mũi tên 8 px (Shift 32), Home/End, Enter thu gọn, nhấp đúp về mặc định.

### Dải panel thu gọn (`Rail`, `PanelChrome.tsx`)
Dùng chung cho cả ba panel của thẻ Dựng (Phong cách video, Thuộc tính, Timeline; profile `build` của `lib/panelLayout.ts`: cột trái 240 px, 200–320). `Editor` nhận cột trái qua prop `left`, các mục Bài/Track qua `idleSections`, thanh phát lớn/dải Cảnh/lưới track qua `bigTransport`/`belowStage`, xem thử qua `preview`.
Dải 36 px nền `surface`, cả dải là một nút mở: biểu tượng panel + tên chạy dọc 12 px `text-muted`; hover nền `surface-raised`. Dưới 1024 px là một hàng ngang.

### Timeline lớp (`LayerTimeline`, tầng 1, D-69)
- **Thước hai dòng** (D-86): hàng thước cao 36 px; dòng trên vị trí nhạc theo tempo (ô nhịp, hoặc `ô.phách` khi phách cách nhau ≥ 40 px; 11 px, đầu ô đậm `text`, bước 1/2/4/8… ô cho khỏi chồng), dòng dưới thời gian (`text-muted`). **Hàng Phase và hàng Nhạc dính** dưới thước (`position: sticky`, nền `surface` đặc, cả cột tên lẫn làn); các hàng track của Nhạc và hàng lớp cuộn dưới. Vào precomp: tự thu phóng tới đoạn lớp COMP hiện (+20 % mỗi bên). Thanh lớp COMP có nút › vuông 20 px ở đầu phải (viền trái 1 px, hover đảo nền, không bóng).
- **Góc công cụ** (trên cột lớp, cao 28 px; nay cao 36 px cùng hàng thước): nút **Thêm** (menu loại widget; cao 24 px như các nút biểu tượng cùng hàng), tách lớp (kéo cắt), gom precomp (hai khung chồng), rồi sau vạch chia: thu nhỏ, vừa cả bài, phóng to, hàng thấp hơn, hàng cao hơn (`.tog`).
- **Hàng Cảnh** (D-86 mục 3, `sceneGroup`): các lớp COMP phủ dưới 90 % bài và nối nhau theo thời gian (cho phép chồng ngắn ở chỗ chuyển cảnh: dưới nửa thanh ngắn hơn, không quá hai cảnh cùng lúc) dùng chung MỘT hàng ngay dưới Phase/Nhạc (`data-testid="scene-row"`, cao bằng hàng lớp; có cảnh chồng thì cao tối thiểu 40 px và hai cảnh chồng nhau nằm xen kẽ nửa trên / nửa dưới, `sceneBands`). Cột trái: biểu tượng precomp · "Cảnh" · số cảnh (cả cụm là nút chọn mọi cảnh, `scene-select-all`) · nút chữ `.tog` 11 px **Tách hàng** / **Gộp hàng** (`aria-pressed`); chọn một cảnh = đảo nền (`row-inv`) + vạch `accent` 4 px, không khung. Làn: thanh của các cảnh vẽ bằng `Bars` như hàng riêng (chọn, dời, cắt mép, nhấp đúp, › đều như cũ); không có tay nắm kéo đổi thứ tự cho cảnh trong hàng. Khi Tách hàng, hàng đầu còn lại một dải cao bằng hàng lớp: "Cảnh · n" (nút chọn mọi cảnh) và nút Gộp hàng; mỗi hàng cảnh nằm đúng chỗ của nó trong chồng lớp (không xếp lại), có số thứ tự theo thời gian 11 px `text-faint` trước tên (`scene-no-<id>`) và vạch `line-strong` 1 px ở mép trái (`scene-mark-<id>`, ẩn khi hàng đang chọn vì đã có vạch nhấn). Nút **Cắt mỗi…** (`SplitEveryMenu`, mũi tên nhỏ sau nút kéo cắt) mở menu theo mẫu menu (portal + `fixed`, vuông, không bóng): 1/2 phách, 1/2/4 ô nhịp. Nút kéo cắt ở hàng Phase (`scenes-from-phases`): Cảnh từ phase.
- **Thả ô phong cách lên cảnh** (T-168): ô trong `VideoStyles` kéo được (MIME `text/x-dawviz-preset`, `lib/presetDrag.ts`); thanh của lớp COMP (hàng Cảnh, hàng riêng) và thanh của `SceneStrip` nhận thả; thanh đang có ô kéo qua có **viền nét đứt 2 px màu `text`** phủ trong thanh (`data-testid="drop-outline"`), không dùng màu nhấn.
- **Thả ô phong cách vào chỗ trống** (D-87, T-171): làn Timeline gốc (`layer-scroller`, ngoài cột tên và thanh precomp `data-comp-drop`), nền `SceneStrip` và thanh tua (`Transport`) nhận thả; khi kéo qua có **vạch dọc nét đứt 2 px màu `text`** tại thời điểm thả (`style-drop-at`, ở Timeline kèm nhãn giờ `formatClock` 11 px nền `raised` viền `control`). Thả mở **`PlaceStyleDialog`** (`place-style`): mẫu hộp thoại vuông (nền `page`, viền `line-strong`, không bóng, lớp phủ `page/60`), tiêu đề 12 px đậm có kẻ dưới; có phase thì danh sách `role=radiogroup` mỗi phase một hàng ≥ `--hit` (tên · "có cảnh" 11 px `text-faint` · khoảng ô nhịp 11 px số đều), chọn = **đảo nền + vạch nhấn 4 px**, mục cuối **Phase mới…**; ô nhập (Tên, Từ, Đến) dạng lưới `nhãn 4,5rem | .field | giờ đã hiểu 11 px muted`, sai = viền `danger` + `aria-invalid`; chân hộp thoại kẻ trên, **Huỷ** (`.btn`) và **Đặt cảnh** (`.btn-primary`, tắt khi chưa hợp lệ). Esc huỷ, Tab bị giữ trong hộp thoại, ↑/↓ đổi phase.
- **Dải Cảnh** (`SceneStrip`, thẻ Dựng khi Timeline đóng, dưới thanh phát lớn): một hàng cao 32 px, viền `line`, nền `surface`, vuông góc; mỗi cảnh của nhóm `sceneGroup` là một nút phủ đúng khoảng của nó trên cả bài (tỉ lệ %), vạch phải 1 px `line`, tên 11 px cắt `…`; đang chọn = đảo nền (`bg-fg text-page`) + vạch `accent` 4 px; thanh rộng từ 72 px có nút › (mở precomp ở thẻ Chỉnh sửa). Ẩn khi nhóm cảnh rỗng. ←/→ chuyển chọn giữa các cảnh.
- **Làn Phase** (24 px, nền `page` 40%): cột trái có cờ + "Phase" + số phase + nút +; mốc phase là vạch trái 2 px màu `text` kèm tên 11 px, kéo được, nhấp đúp đổi tên tại chỗ.
- **Dòng lớp** (24–64 px): tay nắm 6 chấm · mũi tên mở dòng animate (`.hit`, vẽ 16 px; chỉ lớp có hoạt hình, không có thì chừa chỗ) · biểu tượng precomp (lớp COMP) · tên 12 px (`text` khi chọn, `text-muted` khi không; gạch ngang khi ẩn) · ◆ mở keyframe (tô kín khi lớp có keyframe; lớp COMP: › mở precomp) · mắt · khoá. Dòng đang chọn: nền `surface-raised` + vạch `accent` 4 px bên trái (`w-1`). Cuối cột: hàng **Tất cả lớp** (mắt, khoá tổng).
- **Dải đoạn track** (`RangeStrip`, T-52): lớp có `trackRanges` thêm dải cao 8 px sát đáy hàng (thanh co lên tương ứng); mỗi đoạn là một ô viền `line-control` nền `surface-raised` (lớp đang chọn: viền `line-strong` + nền `selection`, không màu nhấn), hai mép là tay nắm rộng 8 px kéo được (cùng cỡ tay nắm hiện dần, ngoại lệ có chủ ý của 24-Pixel Hit vì nằm trong hàng thấp), có focus bàn phím và mũi tên nhích; đoạn tới hết bài không có tay nắm cuối. Không hiện trong precomp.
- **Thanh** (clip): cao bằng hàng trừ 8 px, bo góc nhỏ, viền `line-control`, nền `surface-raised`, tên 11 px dính mép trái thanh (và dính mép trái **vùng nhìn** khi đầu thanh cuộn khỏi màn hình: `overflow-clip` + `position: sticky`, dịch thêm bề rộng cột lớp qua `--tl-tree`); đang chọn: viền `accent` + nền `accent` 15%. Hai mép 6 px là chỗ nắm cắt (hover hiện nền `line-control`). Keyframe của lớp hiện thành thoi 6 px `text-muted` ở đáy thanh (keyframe tóm tắt: mọi thời điểm có keyframe, gộp trùng). Lớp ẩn: thanh mờ 50%.
- **Dòng thuộc tính đang animate** (T-23, 1.1): mũi tên cạnh tên lớp hoặc phím U mở các dòng đang animate của lớp ngay dưới hàng lớp (nhóm và thứ tự như tầng keyframe, `lib/timelineRows.ts`; nhiều lớp mở cùng lúc). Dòng cao 24 px; cột trái: tên 11 px thụt 28 px (`text` khi có keyframe, `text-muted` khi Theo nhạc/biểu thức) · nút ♪ Gắn nhạc nhanh (`QuickMusicButton`, dòng một thuộc tính số/màu). Làn: hình thoi 10 px như tầng keyframe (thoi/vuông/tròn theo cách đi tiếp, chấm nhỏ khi gắn mốc nhạc; đang chọn: `accent`), nối bằng đoạn 1 px `line-control`; vùng bấm 24 px. Dòng Theo nhạc/biểu thức: thanh liền như thanh lớp (viền `line-control`, nền `surface-raised`) ghi "♪ <nguồn>" hoặc "ƒx <biểu thức>" 11 px `text-muted`, dính mép trái vùng nhìn. Khung chọn keyframe: viền `focus` 1 px, nền `accent` 10%, như tầng keyframe. Chỉ dựng dòng và hình thoi trong phần đang thấy (dọc và ngang); làn mỗi dòng là `memo`. Logic ở `lib/layerKeys.ts`.
- **Hiện dần / ẩn dần** (T-113): tay nắm vuông 8 px viền `text`, nền `surface`, ở góc trên đầu/cuối thanh (hiện khi rê hoặc khi lớp đang chọn, hoặc luôn hiện khi đã có fade); dốc = vùng phủ phẳng `page` 40% (không gradient) + đường chéo 1,5 px `text-muted` (như Premiere). Chip khi kéo: "Hiện dần 0,5 s".
- **Bắt dính độ dài**: khi cắt mép, ngoài mép thanh khác còn dính vào độ dài của thanh khác; chip hiện "= <lớp> (<độ dài>)" thay cho thời điểm.
- **Làn Nhạc** (đóng sẵn): hàng tiêu đề 24 px có mũi tên gấp/mở như nhóm của tầng keyframe; mở ra là làn hợp âm rồi một làn mỗi track, cao 20 px, vẽ bằng một canvas đúng phần đang thấy: hợp âm là đoạn xen kẽ nền `surface-raised`, vạch trái `line`, tên 11 px `text-muted`; nốt là gạch cao 2 px màu đang dùng của track (kể cả màu riêng); track đang ẩn có làn trống. Làn không nhận chuột.
- **Hàng track** (T-127, cột trái, cao 20 px): tay nắm 6 chấm (`.hit`, vẽ 16 px) · ô màu `ColorField` kiểu `swatch` · tên 11 px (gạch ngang khi không hiện) · mắt · S · khoá (`.tog` vẽ 18 px). Mọi nút có vùng bấm 24 px qua `::after` (24-Pixel Hit), nhô ra hàng bên cạnh 2 px mỗi phía. Cùng Doc và lệnh với danh sách Track của Xem trước (`trackEdit` từ App); track khoá thì tay nắm, màu, mắt, S bị vô hiệu. Vạch thả khi kéo: 2 px `focus` như hàng lớp.
- **Trượt khi đổi thứ tự** (FLIP, `lib/useFlip.ts`): hàng lớp, làn của lớp và hàng track trượt từ chỗ cũ tới chỗ mới trong 90 ms (đều, không easing mềm), chỉ khi thứ tự đổi; tắt khi `prefers-reduced-motion: reduce`. Danh sách Track của Xem trước trượt bằng framer-motion (`layout`, tween 90 ms đều, `MotionConfig reducedMotion="user"`).
- **Trong precomp**: phần thời gian lớp precomp không hiện được phủ nền `page` 70% (không nhận chuột). Dòng thông số trên sân khấu đổi thành "Trong precomp <tên>".
- Vạch phát, thước, vạch dẫn bắt dính và chip thời gian dùng chung kiểu với tầng keyframe (dưới).

### Menu thả xuống tự dựng và hộp thoại xác nhận (T-114, T-120)
- **Menu** (`AddMenu`, `HistoryMenu`): dùng `useMenuPlacement` (`lib/useMenuPlacement.ts`). Mặc định mở xuống dưới nút; thiếu chỗ phía dưới mà phía trên rộng hơn thì **lật lên** (`bottom-full mb-1`), và chiều cao luôn giới hạn để menu nằm trong cửa sổ (cuộn trong menu). Menu nằm trong vùng cuộn (như menu **Thêm** ở Timeline) phải dựng bằng `createPortal` + `useMenuPlacement(..., { anchor, fixed: true })` (`position: fixed`): menu `absolute` lật lên trong vùng `overflow` bị cắt mất. Mọi menu tự dựng mới phải dùng hook này; ô chọn gốc `<select>` do trình duyệt tự đặt vị trí.
- **Hộp thoại mẫu Chữ** (`TextDialog`, D-78): nền phủ và hộp như hộp thoại xác nhận nhưng `role="dialog"`, `max-w-2xl`, nút đóng `.tog` ✕ ở góc. Hai cột: danh sách mẫu chia nhóm (tiêu đề nhóm 11 px `text-muted`, mục cao `--hit`, chữ `text-xs`, mục đang xem tô `bg-raised`) và ảnh xem trước (`SceneCanvas` trong khung viền `line`, chú thích tên mẫu `text-xs text-muted`). Rê chuột hoặc tiêu điểm đổi ảnh xem trước; **bấm một lần là thêm** (không cần đúp); ↑/↓ đi giữa các mẫu; Esc hoặc bấm ra ngoài hộp = đóng không thêm. Tiêu điểm vào mẫu đầu, Tab xoay vòng, đóng xong trả tiêu điểm.
- **Hộp Mở gói preset** (`PackPreviewDialog`, T-31): mở gói `.dawviz-preset.zip` một preset bằng ô dấu cộng thì hỏi trước khi áp, vì gói là của người khác. Cùng khung `ConfirmDialog` (nền phủ `bg-page/60`, tiêu điểm vào **Huỷ**, Esc = Huỷ, Tab xoay vòng) nhưng `role="dialog"`, `max-w-md`, cuộn khi thấp. Từ trên xuống: ảnh xem trước (`max-h-48`, viền `line`, nền `surface-raised`) kèm chú thích `text-xs text-muted` nói ảnh do tác giả kèm (có thể không khớp) hay dựng tại chỗ trên bài mẫu; `<dl>` lưới 7 rem · nội dung (Tên, Tác giả, Giấy phép, Loại, Tài nguyên, Mô tả nếu có); cảnh báo `text-warning` cho trùng băm, trùng tên, thiếu ảnh; dòng `text-muted` "chưa kiểm duyệt, chưa đổi gì"; hàng nút Huỷ · Áp dụng (nút chính). Huỷ không đổi scene, không thêm bước hoàn tác, chưa thêm tài nguyên nào; API agent (`addPreset`) áp thẳng, không hiện hộp. Ô tick **Kèm ảnh xem trước** của `SharePreset` (bật sẵn) dùng kiểu ô tick của biểu mẫu, `text-xs`.
- **Hộp thoại xác nhận** (`ConfirmDialog`): chỉ cho thao tác làm **mất** thứ không tự khôi phục được (vd. gỡ precomp làm mất hoạt hình của lớp precomp); thao tác hoàn tác được thì không hỏi. Nền phủ `bg-page/60`, hộp `max-w-sm`, `role="alertdialog"`, tiêu điểm vào nút **Huỷ** (chọn an toàn), nút xác nhận kiểu chính, Esc = Huỷ, Tab xoay vòng trong hộp. Không dùng `window.confirm`.
- **Thanh Kiểu** (mục Chữ, `StyleBar` trong `TextPanel`, T-126): một hàng lưới như các ô khác của mục Chữ: nhãn · ô chọn kiểu (`Select`, nhóm `optgroup` "Trong dự án" rồi "Thư viện của tôi") kèm chấm • 14 px màu `text` khi chỗ chữ có ghi đè (chú thích "Đã sửa N thuộc tính so với kiểu") · nút `.tog` ⋯ ở cột 24 px của ↺. Menu ⋯ theo mẫu menu trên (portal + `fixed`, neo vào cả hàng, rộng 16rem): mục không dùng được vẫn nhận tiêu điểm (`aria-disabled`, chữ `text-faint`) và có chú thích vì sao; vạch `line` tách nhóm kiểu của dự án với nhóm thư viện; "Xoá khỏi thư viện…" đổi menu thành danh sách kiểu của thư viện, mục đầu "‹ Quay lại". Đặt tên/đổi tên dùng ô nhập ngay dưới hàng (Enter lưu, Esc huỷ). Ngoại lệ có chủ ý của quy tắc hộp xác nhận: **Xoá kiểu** đang được dùng vẫn hỏi (dù hoàn tác được) vì đổi nhiều chỗ trong dự án cùng lúc; xoá khỏi thư viện hỏi vì không hoàn tác được.
- **Dấu cắt `Crop`** (khung bản in thử) chỉ vẽ khi `ui.proofFrame` bật; áp cho mọi nơi dùng (khung ở thẻ Dựng, tờ Cài đặt, ô thả tệp). Không còn dải xám bên phải khung xem trước.
- **Khoá lớp**: lớp đã khoá thì mọi ô sửa của nó ở bảng bên phải phải `disabled` (kể cả **Hiện trong video**, Nhân bản, Bắt dính khi mọi lớp chọn đã khoá); chỉ ô **Khoá trên khung** còn bật để mở khoá. Ô chỉ để xem (vd. chọn kiểu chữ nào đang hiển thị) được giữ.

### Dán preset (`PastePreset`, cột Phong cách video)
Nút ghost viền `line-control` cả bề rộng dưới ô dấu cộng; mở ra là nhãn 12 px `text-muted`, ô nhiều dòng (`.field`, chữ đơn cách 11 px, 5 dòng, kéo cao được), hàng nút **Thêm preset** (chiếm phần lớn) + **Huỷ**. Ctrl+Enter thêm, Esc đóng.

### Dải agent (`?agent=1`)
Một dòng 12 px trên cùng, viền dưới `guide` 60%, nền `guide` 10% (màu của lớp chỉnh sửa, không phải màu nhấn): báo AI agent có thể điều khiển cửa sổ. Chỉ có khi URL có `?agent=1`.

### Timeline và keyframe (`TimelinePanel`, `KeyframeTimeline`)
- **Thanh tiêu đề** cao 36 px: nút panel, tiêu đề 12 px đậm in hoa, rồi breadcrumb 12 px (Timeline chính › precomp › Keyframe · lớp): mục bấm được `text-muted` gạch chân khi hover, mục cuối `text`. Thông báo theo tình huống (vd. không có gì để tách) là một dải viền `warning` dưới thanh tiêu đề, có nút ×.
- **Góc công cụ** (trên cột cây, cao 28 px): lọc "chỉ thuộc tính đang animate", thu nhỏ, vừa cả bài, phóng to (`.tog`).
- **Thước**: nền `surface`, vạch chính `line-control` + nhãn 11 px `text-muted` số đều, vạch phụ `line`. Đầu vạch phát là ngũ giác nhỏ màu `text`; vạch phát dọc 1 px màu `text` (không màu nhấn, không phát sáng).
- **Nhóm Phần tử** (D-66): mỗi khoá `el:` là một dòng cuối danh sách, nhãn đọc được dựng từ bộ chọn ("Cột 3–8 · Màu", đếm từ 1); dáng dòng như mọi dòng thuộc tính. Timeline lớp (tầng 1) dùng cùng nhãn.
- **Dòng Biến đổi**: Vị trí (x + y chung một dòng, hai ô giá trị, một hình thoi cho keyframe cùng thời điểm), Tỉ lệ (%), Xoay, Độ đục; nhãn ngắn, không đơn vị dài. Rộng/Cao chỉ hiện khi đã animate.
- **Dòng cây** (24 px): đồng hồ · tên 12 px (`text` khi đang animate, `text-muted` khi không; cắt bằng `…` kèm chú thích, cột cây đổi cỡ được) · giá trị tại vạch phát (ô số 60 px khi có keyframe, chữ `text-muted` khi đứng yên, "Theo nhạc" khi binding) · ◀ ◆ ▶ (tam giác đặc, 24 px). Dòng đang chọn: nền `surface-raised` + vạch `accent` 4 px bên trái (`w-1`, như Lớp).
- **Keyframe**: ô 10 px viền 1,5 px. Hình dạng mang thông tin cách đi tiếp: thoi (xoay 45°) = đều, vuông = giữ rồi nhảy, tròn = cong mượt. Chưa chọn: viền `text-muted`, nền `surface`, hover viền `text`. Đang chọn: nền và viền `accent`. Chấm 2 px `text-muted` dưới keyframe = gắn theo nhạc. Vùng bấm 24 px.
- **Đoạn nối** giữa keyframe: 1 px `line-control` 70%; sau keyframe "giữ rồi nhảy" là nét đứt.
- **Binding**: thanh cao 12 px, viền `line-control`, nền `surface-raised`, chữ 11 px "Theo nhạc · nguồn".
- **Vạch dẫn bắt dính**: 1 px `guide` (như đường gióng trên khung) phủ hết các làn khi keyframe hoặc vạch phát đang bắt vào một mốc. Mốc keyframe trên thước: thoi 4 px `text-muted`.
- **Chip thời gian khi kéo**: nền `surface-raised`, viền `line-control`, 11 px số đều, nằm trên keyframe.

### Graph Editor (`GraphEditor`, chế độ Đồ thị của Timeline)
- **Chuyển chế độ**: nhóm nút `.seg` "Danh sách / Đồ thị" ở mép phải thanh tiêu đề Timeline (chỉ hiện khi panel mở và có widget). Chế độ nhớ trong localStorage; vùng chọn keyframe dùng chung hai chế độ. Thành phần tải lười, khung chờ giữ nguyên chiều cao panel.
- **Thanh công cụ** (một hàng, xuống dòng khi hẹp): tên dòng 12 px đậm 500 · `.btn-ghost` Thuộc tính (mở hộp chọn dòng vẽ chồng) · `.seg` Giá trị/Tốc độ/Gia tốc · `.tog` vừa đường cong · `.tog` chữ Chuẩn hoá, Trước khi sửa · vạch chia `line` · `.btn-ghost` Làm phẳng, Thẳng hàng · `.tog` chữ Tách tay cầm · `Select` Giữa các keyframe (cao 24 px) · vạch chia · `.btn-ghost` Sao chép easing, Dán easing, Thư viện easing, Chuyển thành keyframe (chỉ khi dòng chọn có Theo nhạc/biểu thức) · bên phải: Vào/Ra, mỗi phía hai ô số (vận tốc 64 px, ảnh hưởng 56 px). Kết quả Bake: một dòng `text-muted` 11 px `role="status"` dưới thanh công cụ. `.tog` có chữ dùng `!w-auto px-1.5` (cao vẫn 24 px), bật = đảo nền.
- **Vùng vẽ**: thước 22 px nền `surface` như thước Timeline (nhãn 11 px số đều); trục giá trị bên trái 48 px, nhãn 11 px `text-muted`; lưới `line` 50–60%, đường 0 đậm hơn. **Đường cong không dùng màu nhấn, không bảng màu phân loại** (The Curves-By-Stroke Rule): các đường phân biệt bằng mực và kiểu nét theo thứ tự cố định: 1) 2 px `text` liền, 2) 1,5 px `text-muted` đứt 5-3, 3) 1,5 px `text` chấm 1,5-3, 4) 1,5 px `text-muted` gạch-chấm 8-3-2-3, 5) 1,25 px `text` đứt 10-4, 6) 1,25 px `text-muted` đứt 2-2, rồi lặp lại. Tên đường 11 px `text-muted` ở mép phải, ngang giá trị cuối của đường, đẩy cách nhau ≥ 12 px; một dòng thì chỉ tên trục (x/y). Chuẩn hoá: nhãn trục trái là %. Đồ thị Gia tốc: chỉ xem, không có tay cầm.
- **Hộp Thuộc tính**: hộp nổi 240 px mở lên trên nút như Thư viện easing; mỗi mục 24 px: ô đánh dấu · mẫu kiểu nét 24×8 px của đường đang vẽ · tên dòng. Dòng đang chọn luôn đánh dấu, khoá. Esc hoặc nhấp ra ngoài để đóng.
- **Đường cong "ma"** (trước lần sửa gần nhất): 1 px `text-muted` đứt 3-3, mờ 60%, không bắt chuột; hiện khi đang kéo hoặc bật Trước khi sửa.
- **Khung kéo chọn** và **khung bao vùng chọn**: 1 px `line-control` đứt 3-2, không nền. Khung bao (≥ 2 keyframe khác thời điểm, đồ thị Giá trị) có tay nắm hai mép: vạch đặc `text` 3×16 px, vùng bấm rộng 12 px cao hết khung, con trỏ `ew-resize`.
- **Keyframe**: ô vuông 9 px viền 1,5 px (chưa chọn: nền `surface`, viền `text-muted`; đang chọn: nền và viền `accent`), vùng bấm 24 px, focus viền `focus`. **Tay cầm** như `EaseGraph` (cùng hàm `displayBezier`): vạch `line-control`, chấm r 4,5 nền `surface` viền `text`, vùng bấm r 12. Mọi đoạn số (không phải giữ/cong mượt) đều có hai tay cầm: đoạn đều nằm trên đường thẳng ở 1/3 và 2/3 (không chồng lên keyframe); easing có tên không phải bezier hiện tay cầm **xấp xỉ** (bezier gần nhất, fit bình phương tối thiểu): chấm rỗng viền đứt `2 1.5`, vạch đứt `3 2`, chú thích khi rê chuột; kéo thì đoạn chuyển thành cubic-bezier. Vùng vẽ đo bằng ref gọi lại + `ResizeObserver` gắn lại mỗi lần khối được dựng (nhánh "chưa có đường" không dựng vùng vẽ).
- **Vạch phát** 1 px `text`; **vạch dẫn bắt dính** 1 px `guide` (dọc khi bắt thời điểm, ngang khi bắt giá trị tròn); **chip khi kéo** như chip thời gian của Timeline (thời điểm · giá trị, hoặc vận tốc · ảnh hưởng).
- **Thư viện easing**: hộp nổi 256 px mở **lên trên** nút (panel nằm sát đáy màn hình), viền `line-control`, không bóng; mục 24 px gồm hình thu nhỏ 24 px (`EaseThumb`: đường `text` trên nền `bg`) + tên; nhóm "Đã lưu" (có nút × bỏ) và "Dựng sẵn". "Dựng sẵn" dùng chung danh sách `EASE_OPTIONS` (`lib/easeCurve.ts`) với ô **Đường cong** của Animation Inspector (`EaseSelect`): cùng thứ tự, tên, hình thu nhỏ (Penner, Elastic, Bounce, `hold`…); bấm một mục đặt đúng easing có tên đó (không xấp xỉ bằng bezier). "Lưu đường cong này" và "Chia sẻ thành preset" chỉ bật khi đường cong hiện tại là bezier; kiểu khác thì nút tắt, chú thích khi rê (`web.graph.bezierOnly`). Esc hoặc nhấp ra ngoài để đóng.

### Animation Inspector (`AnimationInspector`, `EaseGraph`)
Mục 01 của cột Thiết lập khi Timeline đang chọn keyframe hoặc hàng; các mục sau lùi một số. Đồ thị đường cong vuông, rộng tối đa 15rem, nền `bg`, viền `line-control`: khung 0..1 và đường chéo "đều" bằng `line` (đứt), đường cong thật 2 px màu `text` (mờ `text-faint` khi nhiều giá trị), tay cầm là vạch `line-control` + chấm tròn nền `surface` viền `text`; tay nắm mờ 50% khi nhiều giá trị khác nhau. Tay nắm đặt theo `displayBezier` như Graph Editor: đều = ở 1/3 và 2/3 trên đường chéo; easing có tên không phải bezier = **xấp xỉ** (chấm rỗng viền đứt, vạch đứt, chú thích khi rê chuột); `hold` không có tay nắm. Ô chọn đường cong là **`EaseSelect`** (hộp liệt kê tự dựng theo WAI-ARIA listbox, vì `<option>` gốc không chứa được hình): nút `.field` cao ≥ 28 px gồm `EaseThumb` 24 px + tên + mũi tên của `.select-wrap`; danh sách `role=listbox` nổi dưới nút, viền `line-control`, không bóng, mục 24 px (hình + tên; mục tô `surface-raised` khi rê/bàn phím, mục đang chọn đậm), Lên/Xuống/Home/End/Enter/Esc. Không màu nhấn. **Không dùng màu nhấn** trong đồ thị. Dưới đồ thị: ô chọn đường cong có tên, 4 ô số x1 y1 x2 y2 (D-49: mọi điều khiển kéo có ô số), "Giữa các keyframe", "Sau keyframe cuối", nút xoá. Nhiều keyframe khác nhau thì ô ghi "Nhiều giá trị". **Áp cho (D-66, 2026-12-06):** khi hàng chọn chưa có hoạt hình và loại lớp có phần tử (Phổ tần, Piano Roll, Ô chữ), trên nhóm Keyframe | Theo nhạc | Biểu thức có dòng `.seg` **Cả widget / Phần tử** (lưới dòng thông số `nhãn | ↺ | ô`). Chọn Phần tử mở form phần tử (`ElTargetForm`): Loại (`Select`, chỉ khi lớp có hơn một loại), Phạm vi `.seg` Tất cả / Một / Khoảng, ô số chỉ số (đếm từ 1; Khoảng dùng lưới hai `NumberField` 4,5rem như "Theo nhạc"), Thuộc tính (`Select`), rồi mục Lệch thời gian (`StaggerFields`: ô số giây; Thứ tự và Hạt giống chỉ hiện khi giây > 0 / thứ tự Ngẫu nhiên). Bấm một cách thay đổi tạo khoá `el:` trong một bước hoàn tác và chọn dòng mới. Dòng phần tử đang có hiện lại `StaggerFields` dưới nhóm chế độ; không có Bake. Không màu nhấn mới.

### Trình soạn biểu thức (`ExprEditor`, `BakePanel`, T-29)
Chế độ **Biểu thức** của Animation Inspector. Ô nhiều dòng `.field` (nền `surface-raised`, viền `line-control`, 11 px mono, kéo giãn theo chiều dọc) gồm `<pre aria-hidden>` tô cú pháp nằm dưới `<textarea>` chữ trong suốt cùng phông, lề, cách xuống dòng (`pre-wrap` + `overflow-wrap:anywhere`) và đồng bộ cuộn; không contenteditable. **Tô cú pháp chỉ bằng sắc mực và độ đậm** (One Signal): hàm và từ khoá đậm `text`; biến, hằng, biến `let` `text`; `layer.*` nghiêng `text`; số, màu, chuỗi, toán tử `text-muted`; chú thích nghiêng `text-faint`; đoạn sai `danger` + gạch sóng `danger` 1 px đúng token của vị trí lỗi (lỗi ở cuối nguồn: một ô trống gạch sóng). **Gợi ý**: textarea là `combobox` (`aria-autocomplete="list"`, `aria-activedescendant`), danh sách `listbox` nằm ngay dưới ô trong luồng (không nổi, không bị cột cuộn cắt), nền `surface`, viền `line-strong`, cao tối đa 12rem; mục 11 px: tên/chữ ký mono bên trái, loại (`text-faint`) bên phải; mục đang chọn **đảo nền** (nền `text`, chữ `bg`) và mở thêm chữ ký khác + một câu mô tả. Dòng báo dưới ô: lỗi `danger` kèm biểu tượng (`role="alert"`), cảnh báo lớp không có / vòng phụ thuộc `warning` kèm biểu tượng. **Chuyển thành keyframe** (`BakePanel`): kẻ `line` phía trên, tiêu đề 11 px đậm, `.seg` Theo khung | Theo phách, `NumberField` cột 4,5rem (khung mỗi giây / mẫu mỗi phách, ngưỡng %), nút viền thường (không phải nút chính); kết quả báo ở chế độ Keyframe bằng một dòng `text-muted` `role="status"`.

### Named Rules
**The Invert-To-Select Rule.** Chọn một thứ (ô của `.seg`, mục danh sách, mẫu, hàng) được báo bằng đảo nền (nền `text`, chữ `bg`) hoặc vạch `accent` 4 px, không bằng hộp, tô màu nhấn hay bóng. Hover không được ghi đè diện mạo của thứ đang chọn.

**The Ink-Primary Rule.** Nút chính là nền mực đặc (`.btn-primary`), mỗi hộp thoại hoặc cột chi tiết chỉ một nút; màu nhấn không bao giờ là nền nút. Hover thêm vòng `line-strong` cách 2 px, không làm nhạt nền (`accent/90` bị cấm: chữ trắng trên Đồng sáng chỉ còn 4,39:1).

**The Shape-Carries-Meaning Rule.** Hình dạng keyframe là thông tin (cách đi tiếp), không phải trang trí; không thêm hình dạng hay màu nào chỉ để đẹp.

**The Timeline-Is-Quiet Rule.** Timeline lặp lại hàng chục lần một hàng: mọi trạng thái "bật" trên hàng dùng đổi màu biểu tượng/chữ, không hộp viền; màu nhấn chỉ cho keyframe và dòng đang chọn.

## Do's and Don'ts

### Do:
- **Do** để khung preview luôn hiển thị đúng preset video (mặc định "Bản in" nền trắng) ở cả theme sáng lẫn tối.
- **Do** khai báo theme chỉ bằng các token màu `bg`, `surface`, `surface-raised`, `tray`, `line`, `line-control`, `line-strong`, `text`, `text-muted`, `text-faint`, `accent`, `accent-text`, `focus`, `selection`, `danger`, `warning`, `success`, `scrub-played`, `scrub-rest`, `waveform`, `guide`; thiếu token nào thì lấy của theme mặc định.
- **Do** kiểm AA tự động khi nạp theme (chữ và `accent` 4,5:1 trên ba nền, `accent-text`/`accent` 4,5:1, `line-control`, `guide`, `focus` 3:1, chữ trên khay 4,5:1) và từ chối cả theme nếu trượt.
- **Do** phân vùng bằng đường kẻ 1 px và đánh số mục `01`, `02`, `03` ở inspector và Cài đặt.
- **Do** đặt mọi số liệu bằng chữ số đều, căn phải; mọi thanh trượt có ô số.
- **Do** dùng đảo nền hoặc vạch 4 px để báo mục đang chọn; nút chính là nền mực.
- **Do** vẽ nốt của dự án thành mã vạch (`Barcode`) khi cần một nét trang trí, và đặt `aria-hidden` kèm số bằng chữ.
- **Do** làm hover của nút chính bằng vòng `line-strong` cách nút 2 px; chỉ dùng các kiểu tô nhạt đã có luật kiểm trong `STATE_RULES` (`accent/15`, `accent/10`, `danger/10`, `warning/10`).
- **Do** tự host mọi phông và đưa mọi chữ qua `locales/`.
- **Do** gọi phong cách khung video là "Video styles" / "Phong cách video", và theme app là "Giao diện ứng dụng".
- **Do** đặt khoá (lock) chỉ ở danh sách lớp của Editor; dòng track ở Xem trước có tay nắm kéo, ô màu, mắt, `S`, số nốt.
- **Do** cho panel mới của Editor đổi cỡ bằng `Splitter` và thu gọn được; dùng `lib/panelLayout.ts` cho giới hạn, không tự đặt cỡ cố định.
- **Do** để mục inspector mới đi qua `InspectorSection` (đánh số, gấp được); đừng tự vẽ tiêu đề mục.
- **Do** vẽ lớp chỉnh sửa của Editor (tay nắm, đường gióng, dấu khoảng cách đều, khung chờ, khung kéo chọn) bằng màu `guide` trên nền trắng của tay nắm; riêng **khung chọn** của widget đang chọn và khung bao nhóm là nét đứt 4/3 màu `accent` (vai trò vạch chọn; T-160 finish review); chip số đo trên khung nền trắng, chữ `#1C1C1A`, viền `guide`. Đường gióng nét liền; khung chờ của widget là chấm mảnh nhạt. Lớp này nằm trong bàn đệm quanh khung và không bao giờ vào canvas (T-68).

### Don't:
- **Don't** quay lại giao diện khung cũ: nền xanh đen với màu nhấn xanh dương điện tử, gradient, kính mờ, phát sáng, thẻ bo góc có bóng xếp lưới đều, nút viên thuốc ở mọi nơi (UI-DIRECTION mục 2). Bản 1.0 (Inter, nút chính màu nhấn) đã có ở `/app/1.0/`; không thêm công tắc giao diện cũ vào ứng dụng (D-83).
- **Don't** đảo khung preview thành nền tối khi theme app tối.
- **Don't** dùng hơn một màu nhấn trên một màn hình, hoặc dùng `accent` ngoài năm vai trò đã ghi (thẻ đang mở, vạch chọn 4 px, keyframe đang chọn, phần đã phát, `focus`).
- **Don't** thêm trang trí không mang thông tin (hộp, hoạ tiết, chữ khổng lồ, đường trang trí); mã vạch là trang trí duy nhất.
- **Don't** tô nền nút chính bằng `accent`, và đừng đổi nút chính thành nền nhấn "cho nổi".
- **Don't** dùng nhãn bọc trong ngoặc kiểu `[IN HOA]`.
- **Don't** nhận CSS tuỳ ý trong theme, hoặc cho theme đổi phông, cỡ, khoảng cách, bố cục.
- **Don't** dùng `line` làm viền duy nhất của điều khiển, hoặc dùng màu cam của màu nhấn cho đường gióng.
- **Don't** tô màu nhấn cho vạch phát (vạch phát là mực, chỉ phần đã phát bên trái nó được tô `accent`), đường cong easing hay keyframe chưa chọn; không phát sáng keyframe.
- **Don't** để phím Delete/Ctrl+A trong Timeline lọt ra Editor (xoá hay chọn widget).
- **Don't** làm nhạt nền nhấn khi hover (`accent/90`): chữ trắng trên Đồng sáng chỉ còn 4,39:1.
- **Don't** thêm easing mềm hay chuyển động dài vào đổi trạng thái; đổi tức thì hoặc ≤ 90 ms: `transition` không ghi thời lượng là 80 ms (`transitionDuration.DEFAULT` trong `tailwind.config.js`), mũi tên gấp 75–80 ms, hàng trượt 90 ms; `lib/designRules.test.ts` kiểm bằng quét mã nguồn.
- **Don't** dùng tên, bài hát hay nhận diện của kênh tham chiếu trong preset "Bản in".
- **Don't** dùng ảnh thử AI trong UI-DIRECTION mục 4 hoặc ảnh phác thảo `docs/design/images/datamatics/` như ảnh chụp sản phẩm hay như bản vẽ chi tiết phải chép theo; ảnh phác thảo nền trắng còn dùng đỏ cũ `#D92B21`.
