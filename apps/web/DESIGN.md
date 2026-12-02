---
name: DAW Visualizer
description: Bàn làm việc trật tự như thiết bị studio, bao quanh một khung video "bản in" trắng.
# Nguồn giá trị: apps/web/src/index.css (token theme, dạng "r g b") và tailwind.config.js. Theme tối là mặc định; khoá *-light là theme sáng.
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
typography:
  title:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "15px"
    fontWeight: 700
  body:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "12px"
    fontWeight: 400
  micro:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
rounded:
  sm: "2px"
  md: "4px"
spacing:
  unit: "4px"
  hit: "24px"
  panel-x: "16px"
  row: "24px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-text}"
    rounded: "{rounded.md}"
  button-secondary:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    height: "{spacing.hit}"
  toggle-on:
    backgroundColor: "{colors.selection}"
    textColor: "{colors.text}"
    rounded: "{rounded.sm}"
    size: "{spacing.hit}"
  input-number:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.text}"
    rounded: "{rounded.md}"
    height: "{spacing.hit}"
  keyframe-selected:
    backgroundColor: "{colors.accent}"
    size: "10px"
  keyframe:
    backgroundColor: "{colors.surface}"
    size: "10px"
---

# Design System: DAW Visualizer (apps/web)

Nguồn quyết định: `docs/design/UI-DIRECTION.md` (mục 5.3 cấu trúc D + A + E, mục 5.4 token màu, mục 7 nguyên tắc) và BRD D-51…D-54. Tệp này là bản rút gọn cho người và agent dựng giao diện; khi hai nơi lệch nhau, UI-DIRECTION và BRD thắng, và tệp này phải sửa theo.

**Bản 1.1 (D-82):** giao diện web và màn hình Thư viện sẽ được thiết kế lại theo thế giới **Datamatics** (đã chốt 2026-12-01; T-160, [UI-DIRECTION §8.5](../../docs/design/UI-DIRECTION.md), hợp đồng hướng đi ở `.impeccable/surfaces/src-app-tsx.md`). Đến khi dựng xong và tệp này được viết lại từ bản đã dựng, hệ dưới đây vẫn là chuẩn cho mọi sửa đổi.

Mã trong `apps/web` đã dựng theo hệ này (T-48 trở đi): token ở `src/index.css`, lớp dùng chung (`.tog`, `.seg`, `.btn-ghost`, `.field`, `.hit`) ở cùng tệp, component ở `src/components/`. Giao diện khung cũ (nền xanh đen, nhấn xanh dương, thẻ bóng đổ, nút viên thuốc, ánh sáng nền) là phản mẫu (UI-DIRECTION mục 2). Tệp này ghi lại hệ đã dựng; khi thêm component hay mẫu bố cục mới thì cập nhật mục Components/Layout trong cùng lần sửa (AI_CONTEXT quy tắc 3b).

## Overview

**Creative North Star: "Bàn in thử trong phòng máy"**

Giao diện là một thiết bị studio hiện đại đặt cạnh một tờ bản in thử: thân máy trật tự, dày đặc, mọi nhãn và con số đúng chỗ như chữ in lụa trên mặt thiết bị; ở giữa là khung video trắng được trình bày như một bản in đang kiểm, có dấu cắt ở góc và thông số kỹ thuật chạy dọc mép. Giao diện lùi lại để khung video là thứ nổi nhất màn hình.

Cấu trúc ghép từ ba nguồn (D-53): **mật độ và trật tự** của phần cứng studio (D), **kẻ mảnh, số mục 01–04 và số căn phải** của bản in Thuỵ Sĩ (A), **sân khấu đóng khung bản in thử** của phòng tối (E). Đây là một cấu trúc cố định; theme chỉ thay màu trên cấu trúc đó (D-52).

Trang trí phải mang thông tin: số mục, thông số khung, số liệu căn phải. Không có trang trí nào chỉ để đẹp.

**Key Characteristics:**
- Khung preview là video, luôn theo preset video (mặc định "Bản in" nền trắng, D-51), kể cả khi theme app tối.
- Một màu nhấn duy nhất cho mỗi bảng màu; nền, bề mặt, kẻ và chữ dùng chung cho mọi bảng.
- Phân vùng bằng đường kẻ 1 px, không bằng thẻ nổi có bóng.
- Một grotesk trung tính tự host cho mọi chữ, chữ số đều (tabular), số căn phải.
- Dày đặc nhưng chịu được 15+ track và inspector ở chế độ Nâng cao dài gấp ba.

### Named Rules
**The Two Worlds Rule.** Theme app không bao giờ chạm vào khung video, và preset video không bao giờ chạm vào giao diện app. Bất kỳ token app nào xuất hiện bên trong canvas là lỗi.

**The Colour-Only Theme Rule.** Một theme chỉ được khai báo giá trị cho các token màu đã định. Phông, cỡ, khoảng cách, bo góc, bố cục và component không thuộc theme; CSS tuỳ ý không được nhận (D-52).

## Colors

> **Bản 1.1 (T-160 (b), 2026-12-02):** màu và phông đã chuyển sang hướng Datamatics (D-82, UI-DIRECTION 8.5, 8.7). Bố cục, cỡ chữ và component bên dưới vẫn là của 1.0 cho tới khi T-160 (c), (d) dựng lại; T-160 (f) viết lại cả tệp này.

Chiến lược: đen trắng như nghệ thuật dữ liệu, mực trên một lớp nền, cộng đúng một màu nhấn có vai trò. Giá trị **đã kiểm AA tự động** (`lib/theme.test.ts` đọc `src/index.css`, 4 bảng màu × 2 nền).

### Primary
Mỗi bảng màu dựng sẵn chỉ đổi màu nhấn. `accent-text` là chữ trên nền nhấn: trắng ở nền sáng, `bg` ở nền tối.

| Bảng màu | `accent` sáng | `accent` tối |
| :--- | :--- | :--- |
| **Đỏ tín hiệu** (mặc định) | `#CE261C` | `#FF3B30` |
| **Cam studio** | `#BE3D04` | `#FF6A2B` |
| **Đồng** | `#85642E` | `#C9A467` |
| **Hồng riso** | `#BE2C7B` | `#FF5CB8` |

Lựa chọn đã lưu từ 1.0: "Bản in đỏ" (`print`) đổi thành Đỏ tín hiệu, ba bảng còn lại giữ nguyên (`LEGACY_PALETTES` trong `lib/theme.ts`, `public/theme-boot.js`).

Vai trò của màu nhấn (Datamatics) và chỉ những vai trò này: thẻ đang mở, vạch chọn 4 px, keyframe đang chọn, vạch phát và phần đã phát (thanh tua, mã vạch), `focus`. Nút "Xuất video" là nền mực đặc, không phải nền nhấn; mục đang chọn dùng đảo nền (nền `text`, chữ `bg`).

### Neutral
| Token | Sáng | Tối | Vai trò |
| :--- | :--- | :--- | :--- |
| `bg` = `surface` | `#F2F2F0` | `#121212` | Một lớp nền cho mọi vùng; không panel riêng |
| `surface-raised` | `#FAFAF9` | `#1C1C1C` | Ô nhập, menu, hover |
| `tray` | `#E4E4E1` | `#121212` | Khay sân khấu quanh khung video; chỉ chứa khung và lớp phủ |
| `line` | `#BBBBB9` | `#505050` | Kẻ phân vùng 1 px (mực 25 % / 30 %); không bao giờ là viền duy nhất của điều khiển |
| `line-control` | `#6D6D6C` | `#8E8E8E` | Viền điều khiển (mực 60 %, 3:1) |
| `line-strong` | `#141414` | `#E0E0E0` | Mực: kẻ nhấn mạnh, mã vạch |
| `text` | `#141414` | `#E0E0E0` | Chữ chính (mực) |
| `text-muted` | `#5E5E5E` | `#9A9A9A` | Nhãn, chú thích, đơn vị |
| `text-faint` | `#666664` | `#858585` | Bậc chữ phụ thứ ba (vẫn đạt 4,5:1) |

### Trạng thái và thanh phát
`danger` `#951A12` / `#FF8A80`, `warning` `#8A5A00` / `#E8B44A`, `success` `#2E6B34` / `#7FC48A` (sáng / tối), mỗi lỗi và cảnh báo luôn kèm biểu tượng; `selection` `#D0D0CC` / `#3A3A3A` (nền chữ được chọn); `focus` = `accent`; thanh tua: `scrub-played` = `accent` (phần đã phát), `scrub-rest` = `line-control`; `waveform` = `text-faint`. `guide` (đường gióng ở Edit Mode, REQ-GRAPHICS-02) là `#008C9E` ở cả hai nền, vẽ trên khung video nên không đổi theo theme.

### Named Rules
**The One Signal Rule.** Mỗi màn hình chỉ có một màu nhấn, dùng cho đúng các vai trò kể trên. Không có màu nhấn thứ hai, không gradient, không phát sáng.

**The Danger-Is-Not-Accent Rule.** `danger` phải khác rõ `accent` (đỏ tín hiệu và `danger` chỉ cách nhau 1,55–1,61:1), nên lỗi luôn đi kèm biểu tượng cảnh báo, để nút xuất và vạch phát không bị đọc như lỗi.

**The Faint-Is-Still-Text Rule.** `text-faint` là chữ, nên đạt 4,5:1 trên `bg`, `surface` và `surface-raised` như mọi chữ khác. Chi tiết nhạt hơn mức đó không phải chữ (đường kẻ, dấu cắt, vạch chia) và dùng token kẻ.

**The Visible-Edge Rule.** Điều khiển nhận ra được nhờ `line-control` (3:1 trên cả ba nền và trên khay, WCAG 1.4.11). `line` chỉ để phân vùng.

**The Accent-Anywhere Rule.** `accent` đạt 4,5:1 trên `bg`, `surface` và `surface-raised`, `accent-text` đạt 4,5:1 trên `accent`; trên khay chỉ cần 3:1 vì khay không có chữ màu nhấn. Khi chỉnh hoặc thêm bảng màu, giữ tông và độ rực (OKLCH H, C), chỉ dịch độ sáng L.

## Typography

**Body Font:** JetBrains Mono 400 và 700 (OFL), tự host qua `@fontsource/jetbrains-mono` (fallback `ui-monospace, monospace`), D-84
**Display Font:** cùng JetBrains Mono; không có phông display riêng
**Label/Mono Font:** một phông mono cho mọi chữ (Datamatics)

**Character:** Một phông mono làm mọi việc, như bảng dữ liệu: rõ, đều, mọi chữ số đã thẳng cột. Cá tính đến từ trật tự và mã vạch nốt, không từ phông. Quyết định cỡ ở D-84 (nhãn và nút 11 px giãn −0,02 em, giá trị và tiêu đề mục 12 px, tiêu đề mục in hoa đậm giãn 0,08 em) áp khi dựng khung và panel (T-160 (c), (d)); thang bên dưới vẫn là của 1.0.

### Hierarchy
Thang cố định (px, không co giãn theo khung): **17** đậm 600 (tên widget đang chọn), **15** đậm 600 (tiêu đề mục inspector, tiêu đề panel Lớp), **13** (chữ chính: tên lớp, tiêu đề panel Timeline, ô thời gian), **12** (`text-xs`: nhãn inspector, ô số, nút phụ, dòng cây thuộc tính), **11** (nhãn thước Timeline, chip thời gian khi kéo, tên x1/y1 của bezier). Khoảng cách dòng `leading-tight`/`leading-snug` cho nhãn nhiều dòng. Các ràng buộc đã chốt:
- **Nhãn mục** (`01 Song`, `02 Look`, `03 Tracks`…): lớn hơn chữ thường đúng một bậc; số mục đứng trước tên mục.
- **Chữ thường và nhãn ở inspector:** đọc được ở 12–13 px (tiêu chí 3.6.3).
- **Số liệu:** `font-variant-numeric: tabular-nums`, căn phải trong cột.
- **Nhãn `ADV`:** nhãn nhỏ đánh dấu dòng chỉ có ở chế độ Nâng cao.

Phông trong **khung video** (Space Grotesk cho tiêu đề và hợp âm của preset "Bản in", D-51) thuộc thế giới video, do Render Core nạp; không dùng nó cho giao diện app.

### Named Rules
**The No-Giant-Type Rule.** Không có chữ khổng lồ làm trang trí (hướng F bị loại vì chữ "PREVIEW" chiếm 20% bề rộng mà không mang thông tin).

**The Self-Hosted Rule.** CSP chỉ cho `font-src 'self'`: mọi phông được đóng gói trong repo, có giấy phép mở (OFL), không nạp từ CDN.

**The Long-String Rule.** Mọi chữ đi qua `locales/en.json` và `locales/vi.json`; bố cục phải chịu được chuỗi tiếng Việt dài hơn tiếng Anh mà không tràn, không cắt mất nghĩa.

## Layout

Bố cục desktop, bản 1.0 chỉ desktop. Thanh trên hai hàng; dưới đó ba cột: cột trái hẹp, sân khấu ở giữa, inspector ở phải. Thẻ Editor có thêm panel **Timeline và keyframe** ở đáy (D-64). Quy tắc từng vùng theo UI-DIRECTION mục 5.3:

| Vùng | Quy tắc |
| :--- | :--- |
| Thanh trên, hàng 1 | Biểu tượng + "DAW Visualizer", tên file đang mở; bên phải: `Basic \| Advanced`, "Open file", nút chính "Export video" (màu nhấn), nút sáng/tối, ngôn ngữ |
| Thanh trên, hàng 2 | Thẻ **Preview / Editor / Settings**, thẻ đang mở gạch chân màu nhấn |
| Cột trái | "Video styles" (phong cách video, không gọi là theme): chỉ chứa preset scene (Paper, Mặc định), mỗi mục có ảnh thu nhỏ do Render Core vẽ, cắt quanh vạch phát và phóng ~2 lần. Bộ kiểu nốt dựng sẵn là chọn ở mục `02 Look`, không ở cột này |
| Sân khấu | Preview luôn trắng theo preset, kể cả theme tối. Khung "bản in thử": dấu cắt ở góc, thông số kỹ thuật dọc mép (kích thước, tỉ lệ, tên phong cách; không có thời gian, vì thời gian đã ở thanh phát), dải xám bên cạnh; mặc định bật, tắt được trong Settings |
| Thanh phát | Lùi / phát / tới (biểu tượng, không chữ), thanh tua có sóng âm mờ của file âm thanh nếu có, thời gian kiểu nhạc tô màu nhấn khi đang phát |
| Inspector | Mục đánh số `01 Song`, `02 Look`, `03 Tracks`…; "More options" ở đầu mục (REQ-UI-13); mọi thanh trượt có ô số căn phải (REQ-UI-15); dòng Nâng cao có nhãn nhỏ `ADV` |
| Dòng track | Tay nắm kéo đổi thứ tự, ô màu, mắt (ẩn/hiện), `S` (solo), số nốt căn phải. **Không** có khoá ở Preview; khoá chỉ ở cột lớp trên Timeline của Editor |
| Panel Editor (D-64, D-69) | Từ 1024 px: lưới hai cột (sân khấu · Thiết lập) × hai hàng (trên · Timeline); cột Thiết lập cao hết hai hàng, Timeline nằm dưới sân khấu. Không còn cột Lớp riêng: cột lớp nằm trong Timeline (timeline lớp). Timeline mở sẵn ở cả hai chế độ, kéo cao tới khi sân khấu còn 180 px. Mọi panel đổi cỡ bằng thanh chia, thu gọn được (Ctrl+Alt+B / Ctrl+J), cỡ nhớ trong localStorage (`lib/panelLayout.ts`). Dưới 1024 px: xếp dọc sân khấu → Timeline (cao 24rem) → Thiết lập, thanh chia ẩn |
| Timeline | Hai tầng (D-69): timeline lớp (mỗi lớp một hàng, mỗi khoảng hiển thị một thanh) và keyframe của một lớp. Một vùng cuộn chung: cột lớp / cột cây thuộc tính **dính trái**, thước **dính trên**, hàng cao 24 px (timeline lớp: 24–64 px, mặc định 32); nhóm "Biến đổi" và các nhóm thuộc tính widget (Vạch phát, Bàn phím, Lưới, Nốt, Phát sáng, Màu… theo `propGroup` trong `lib/timelineRows.ts`) gấp được, nhóm chỉ mở sẵn khi có thuộc tính đang animate. Làn có lề trái 10 px để keyframe ở 0:00 không bị cắt. Vạch chia dọc theo vạch thước (`line` 60%) |
| Phân vùng | Kẻ mảnh 1 px (`line`), không thẻ có bóng; bo góc nhỏ đồng nhất cho ô nhập và nút |
| Chữ | Một grotesk trung tính tự host cho mọi chữ; chữ số đều; nhãn mục lớn hơn chữ thường một bậc, không chữ khổng lồ |

Cơ bản / Nâng cao (REQ-UI-13): công tắc ở thanh trên đổi cả giao diện; ở thẻ Preview, Nâng cao mở rộng inspector **ngay tại chỗ** với cùng bố cục; ở Cơ bản, mỗi mục có "More options" để mở phần nâng cao của riêng mục đó. Thẻ Editor chứa thứ quá nhiều cho inspector (khung chọn và đường gióng, danh sách lớp, thuộc tính widget, timeline).

Bề rộng panel (mặc định, giới hạn kéo): Thiết lập 336 px (272–560), Timeline cao 220 px (140–2000, kẹp để sân khấu còn 180 px), cột lớp / cột cây Timeline 300 px (248–480); dải thu gọn 36 px. Cột trái của thẻ Xem trước: 168 px (136–320). Nhịp khoảng cách theo bậc 4 px: lề ngang panel 16 px, khoảng giữa các dòng trong mục 10 px, hàng danh sách/cây 24 px. Mật độ kiểu thiết bị, chịu được 15+ track và inspector Nâng cao dài gấp ba (mục gấp được); lưới dùng `minmax(0, 1fr)` để không tràn khung hẹp.

### Named Rules
**The Stage-First Rule.** Khung preview là vùng lớn nhất và nổi nhất màn hình ở thẻ Preview; không vùng giao diện nào tranh chỗ với nó.

**The Stage-Keeps-Its-Floor Rule.** Ở Editor, panel nhường chỗ trước sân khấu: khi cửa sổ hẹp hoặc thấp, cột lớn hơn co trước (không dưới giới hạn của nó) và Timeline thấp bớt, để sân khấu luôn còn tối thiểu 360 × 180 px (Timeline kéo cao được tới đó, D-69). Riêng bề rộng của chính khung xem trước (`STAGE_MIN_WIDTH` ở `lib/useStageWidth.ts`) có sàn 200 px (1.0, trước là 280) để khung dọc 9:16 thu nhỏ được. Cỡ người dùng đã lưu không bị ghi đè.

## Elevation & Depth

Phẳng. Chiều sâu chỉ đến từ bậc tông nền (`bg` → `surface` → `surface-raised`) và đường kẻ 1 px. Không bóng đổ, không kính mờ, không ánh sáng nền, không phát sáng.

Sân khấu có chiều sâu riêng theo kiểu bản in thử (E): khung trắng đặt trên `bg`, **dấu cắt mảnh ở bốn góc**, **thông số kỹ thuật chạy dọc mép** (kích thước, tỉ lệ, tên phong cách; không có thời gian, vì thời gian đã ở thanh phát), **dải xám** bên cạnh. Lớp đóng khung này mặc định bật, tắt được trong Settings, và nằm ngoài canvas (không bao giờ vào video xuất).

### Named Rules
**The No-Shadow-Card Rule.** Không có thẻ nổi có bóng. Vùng tách nhau bằng đường kẻ `line`, không bằng hộp.

## Shapes

Hình khối phẳng, gọn như mặt thiết bị. Đường kẻ phân vùng 1 px. Ô nhập và nút dùng **một bo góc nhỏ đồng nhất**: 4 px (`rounded`); nút bật/tắt nhỏ, ô trong nút chia đoạn và keyframe 2 px (`rounded-sm`); chấm và tay nắm tròn (`rounded-full`). Thanh trượt kiểu fader phẳng; công tắc và nút chọn kiểu nút vuông nhỏ của thiết bị. Khung preview giữ cạnh vuông của khung hình video.

Thanh trượt luôn đi kèm ô số căn phải (REQ-UI-15, D-49): không thuộc tính nào chỉ chỉnh được bằng chuột.

### Named Rules
**The 24-Pixel Hit Rule.** Mọi điều khiển bấm được có vùng nhận bấm tối thiểu 24 × 24 px (`--hit` trong `index.css`, WCAG 2.5.8 AA), dù phần nhìn thấy nhỏ hơn (ô màu 14 px, thanh trượt 16 px, nút ghost 20 px). Nới bằng vùng vô hình, không bằng chỗ chiếm trong bố cục: lớp `.hit`, `.btn-ghost`, `.tog` dùng `::after` căn giữa; ô nhập chữ/số, thanh trượt và ô màu (không có `::after`) dùng `--hit` làm chiều cao tối thiểu, hoặc padding trừ lề âm để phần nhìn thấy giữ nguyên. Điều khiển mới phải qua quy tắc này, không tự đặt cỡ riêng. Hai điểm cần biết: ô nhập số cao 24 px thay vì 22 px (khung nhìn thấy được); ô đánh dấu gốc 13 px luôn nằm trong `<label>` bấm được cả dòng, nên vùng bấm thật là cả dòng đó.

## Components

Mọi component dùng token màu qua lớp Tailwind (`bg-surface`, `text-muted`, `border-control`…), không màu cứng. Trạng thái chung: hover nền `surface-raised`, focus vòng 2 px `focus` (lệch 2 px, quy tắc chung trong `index.css`), tắt `opacity` 40–60% kèm con trỏ cấm.

### Mã vạch nốt (`Barcode`, T-160 c, D-82)
Nét riêng của hướng Datamatics: nhịp đánh nốt vẽ thành vạch dọc 1 px, cao theo mật độ (thang log, `lib/barcode.ts`). Dùng `<Barcode ast trackId? shown? shownKey? played? height dim sine />` (một track hoặc cả bài, track ẩn không góp vào mã vạch cả bài) hoặc `<PlayingBarcode playback …/>` để chỉ nó vẽ lại mỗi khung. Canvas 2D hai lớp: tĩnh (mực = token `text`) và phủ cắt theo `played` (màu nhấn = `accent`); đọc token qua `getComputedStyle`, tự vẽ lại khi `<html>` đổi `data-theme`/`data-palette`. `dim` mờ 30 % khi track/làn khác đang chọn; `sine` thêm đường sin mảnh của thanh tua (cao 56 px). `aria-hidden`, không nhận focus (số nốt phải có ở dạng chữ cạnh nó). Chưa gắn vào màn nào; đo 500.000 nốt gom 3 ms.

### Hộp tự dựng chuyển động nốt (`NoteTransitionEditor`)
Hộp viền `line` bo 4 px trong mục Thiết lập của Piano Roll, chỉ hiện khi chọn Tuỳ chỉnh: khung xem trước (canvas 240×64, nền `surface-raised`, nốt tô theo màu `accent`), rồi bốn `fieldset` pha (tiêu đề 12 px đậm 500, đường kẻ `line` phân cách), mỗi pha lưới 2 cột gồm `NumberField` và `Select` dùng chung; không có màu hay cỡ riêng. Xem trước đứng yên khi hệ thống bật giảm chuyển động.

### Thanh trên và thanh phát (1.1, T-160 (c))
Thanh trên một hàng 48 px: tên ứng dụng in hoa đậm giãn 0,08 em, tệp đang mở sau kẻ dọc `line`, các thẻ cao bằng thanh (đang mở: chữ đậm + gạch dưới 2 px `accent`), bên phải Hoàn tác/Làm lại, `.seg` Cơ bản|Nâng cao, Mở tệp (`.btn`), Xuất video (`.btn .btn-primary`: nền mực đặc; chưa có dự án thì chỉ viền, mờ 40 %). Thanh phát (`Transport.tsx`): nút 32 px viền `line-control`, Phát nền mực, Lặp bật = đảo nền + chấm `accent` 4 px; vị trí nhạc `036.2.1` 24 px đậm; thanh tua 56 px chứa `Barcode` (bước 3 px, sin ở dải giữa 40 %), ô trượt gốc phủ kín và trong suốt, focus bàn phím = viền `focus` 2 px quanh thanh; nhãn đoạn bài từ marker. Nút chọn chia đoạn (`.seg`): ô liền viền, ô đang chọn đảo nền.

### Hộp thoại (1.1)
Mọi hộp thoại (Xuất, Chữ, Photoshop, xem trước gói preset, xác nhận) và các biểu mẫu nội tuyến (Chia sẻ preset, chọn xung đột khi nhập bộ preset) theo mẫu `ConfirmDialog`. Lớp phủ `bg-page/60`; hộp `border border-line-strong bg-page`, không bo góc, không bóng, không gradient. Tiêu đề hộp `text-[13px] font-bold`; tiêu đề nhóm `text-xs font-bold uppercase tracking-[0.08em]`. Mỗi hộp có một nút chính duy nhất `btn btn-primary` (nền mực, không nền nhấn); nút khác `btn`; nút đóng dùng `.tog`. Mục đang chọn trong danh sách: vạch nhấn 4 px bên trái cộng chữ đậm (hộp Chữ). Ảnh thu nhỏ hoặc khung video trong hộp: viền `border-line-strong` 1 px trên nền khay `bg-tray`. Lỗi, cảnh báo luôn kèm biểu tượng trạng thái. Vùng bấm ≥ 24 px.

### Nút
- **Nút chính** ("Export video"): nền `accent`, chữ `accent-text`, bo 4 px; hover là vòng `line-strong` cách 2 px, không làm nhạt nền.
- **Nút phụ**: nền `surface-raised`, viền `line-control`, chữ 12 px đậm 500, cao 24 px; hover viền `line-strong`.
- **Nút ghost** (`.btn-ghost`): chữ `text-muted`, hover nền `surface-raised`.
- **Nút bật/tắt nhỏ** (`.tog`, 24 px): bật = nền `selection` + vòng `line-strong` + chữ đậm. Dùng cho mắt, khoá, S, lọc Timeline, "vừa cả bài". **Ngoại lệ có chủ ý:** đồng hồ animate và ◆ tại vạch phát trên Timeline *không* dùng kiểu bật này (quá nặng khi lặp mỗi dòng): bật = biểu tượng `text` (tắt: `text-faint`), ◆ tô kín khi có keyframe tại vạch phát.
- **Nút chia đoạn** (`.seg` / `.seg-btn`, vai trò radio): ô đang chọn nền `surface-raised` + vòng `line-strong` + chữ đậm; màu trung tính, không màu nhấn.
- **Phản hồi hover của mọi điều khiển bấm được** (rà 2026-12-01): nút phụ trong hộp thoại ("Bắt đầu xuất") và tên track có nền `surface-raised`; ô màu 14 px (`.color-swatch`) hiện vòng `line-strong`; ô tick/radio gốc nằm trong `<label>` bấm được cả dòng hiện viền `line-strong` quanh ô khi rê vào dòng. Ngoại lệ có chủ ý: ô/nút đang chọn giữ nguyên diện mạo, mục menu đang có focus đã tô nền sẵn.
- **Menu và bảng nổi** (menu Thêm, Lịch sử, menu ⋯ của kiểu chữ, ColorField, `CompactGroup`): nền `surface`, viền `line-strong`, **không bóng** (No-Shadow-Card, đã bỏ `shadow-sm`/`shadow-lg` còn sót); mục menu hover/focus nền `surface-raised`. Menu Thêm: mỗi mục có ô ảnh xem trước 80×45 (`aspect-video`, viền `line`) bên trái tên; ảnh vẽ lười bằng Render Core, ô trống giữ chỗ trong lúc chờ. Mọi loại đều có ảnh: Bản nhạc vẽ vài ô nhịp mẫu (VexFlow nạp lười lần đầu mở menu, nên ảnh này về sau cùng), Ảnh vẽ biểu tượng khung ảnh (`drawImageIconPreview`, không dùng ảnh của ai). Dựng bằng portal và `useMenuPlacement` để không bị vùng cuộn cắt và luôn nằm trong khung nhìn (đã đo ở 1024×640 và 1280×720, vi và en).

### Thanh công cụ vẽ và lớp vẽ (`DrawToolbar`, `DrawLayer`, T-135)
- **Thanh công cụ** ở dòng thông số trên khung, trước bộ chọn tỉ lệ: một `.seg` vai trò radio gồm năm nút chỉ biểu tượng 14 px (Chọn, Bút, Cọ, Chữ nhật, Elip), tên và phím tắt ở `title`/`aria-label`; đang dùng công cụ vẽ thì thêm `ColorField` kiểu `compact` cho màu nét, màu tô, `NumberField` rộng 64 px cho độ dày, và nút ghost **Lớp mới** khi nét sẽ thêm vào lớp đang chọn. Không màu nhấn (One Signal).
- **Lớp vẽ** là SVG phủ khung theo toạ độ thiết kế như `EditorOverlay`, không vào video. Mọi nét phụ (khung kéo, đường nối tới con trỏ, đường của lớp đang sửa điểm, tay nắm) dùng token `guide`; nét đang vẽ xem trước bằng chính màu và độ dày sẽ lưu. Điểm neo vuông 8 px, tay nắm tròn 8 px, nền trắng viền `guide` (như tay nắm co giãn); điểm đang chọn tô `guide`.

### Nhóm thu gọn (`CompactGroup`) và thẻ báo thiết bị (`DeviceNotice`)
`CompactGroup` bọc thanh công cụ và bộ chọn tỉ lệ ở đầu sân khấu của thẻ Chỉnh sửa. Dòng đó rộng dưới 560 px (`useElementWidth`) thì mỗi nhóm chỉ còn một nút tóm tắt (công cụ hoặc tỉ lệ đang chọn, thêm ▾); rê chuột, focus bàn phím hoặc bấm thì bung bảng nổi đè lên trên (nền đặc, viền `line-strong`, không bóng, không đẩy bố cục), Esc đóng và trả focus, chọn một mục thì đóng. Dùng `aria-haspopup`/`aria-expanded`. Khi chuột đang rê trên nhóm (kể cả chạm: trình duyệt phát `mouseenter` trước `click`), bấm nút tóm tắt **không** đóng bảng vừa bung; bàn phím vẫn bật/tắt như cũ. `DeviceNotice`: thẻ nổi ở đầu màn hình cho điện thoại và máy tính bảng, kiểu cảnh báo như Notices (viền `warning/60`, tô `warning/10` trên nền đặc, biểu tượng `StatusIcon`), nút × đóng, nhớ trong `sessionStorage`.

### Thẻ biểu thức đã tắt (`LiveCanvas` trong `Stage.tsx`, T-30)
Dải ngang ở mép trên khung video (bên trong khung `figure`, ngoài video xuất), `role="status"`: nền đặc `surface`, viền dưới `warning/60`, `StatusIcon` cảnh báo, một câu ngắn có số lượng và nút `btn-ghost` **Bật lại**. Chỉ hiện khi ít nhất một biểu thức lỗi đã bị tắt trong phiên (`lib/exprGuard.ts`); không đóng được vì nút Bật lại là lối ra duy nhất. Cùng chỗ với dải `frame-timeout` (đáy khung), không chồng nhau.

### Ô nhập
- **Ô số** (`NumberField`): nền `surface-raised`, viền `line-control`, chữ số đều căn phải, cao 24 px; kéo trên ô để đổi (Shift ×10, Alt ×0,1), gõ phép tính/đơn vị; lỗi hiện chữ + biểu tượng, viền `danger`.
- **Ô cao độ** (`PitchField`, T-129): chính là `NumberField` với `format`/`parse` riêng: lưu số MIDI 0–127 nhưng hiện và nhận tên nốt (`C#3`), kéo theo nửa cung; dùng mẫu này cho mọi ô số cần hiện giá trị bằng chữ.
- **Ô thời gian** (`TimeField`): cùng dáng, `m:ss.mmm`, có trạng thái tắt.
- **Ô chọn** (`Select`): lớp `.field`, mũi tên vẽ bằng SVG.
- **Cỡ khung** (`FrameSizeFields`, mục Cỡ khung ở Nâng cao): dòng `Select` Cỡ (mục "Tuỳ chỉnh" tự hiện khi không khớp preset), hai `NumberField` Rộng/Cao cùng lưới 4,5rem, dòng cuối là ô tick Khoá tỉ lệ · tỉ lệ rút gọn · nút `.tog` ⇄. Khoá tỉ lệ chỉ ở giao diện.
- **Ô màu** (`ColorField`, T-49): thay mọi `<input type="color">`. Ô vuông 24 px viền `line-control`, màu phủ trên nền ô cờ để thấy alpha; mở bảng nổi (portal, `surface-raised`, viền `line-strong`) gồm vùng độ bão hoà/độ sáng, thanh sắc màu, thanh alpha (chỉ khi ô nhận alpha), ô nhập mã (HEX 3/4/6/8, rgb, hsl, hsv, oklch, tên CSS), công tắc HEX/RGB/HSL/HSV (`.seg`), sao chép, hút màu (chỉ khi trình duyệt có EyeDropper) và 12 màu gần đây. Màu ra luôn `#rrggbb` hoặc `#rrggbbaa`; một lần kéo là một bước hoàn tác. Bàn phím: ←/→/↑/↓ trên vùng màu và thanh (Shift ×10), Esc đóng và trả tiêu điểm. Mã sai: chữ lỗi + biểu tượng, viền `danger`.
- **Bảng màu** (`PalettePanel`, đầu mục Track): dán danh sách, mở tệp `.gpl`/JSON/biến CSS, hoặc lấy màu track hiện tại; sửa từng ô bằng `ColorField`, lưu theo tên (localStorage), "Áp lần lượt cho track" là một bước hoàn tác.

### Mục inspector (`InspectorSection`)
Tiêu đề là một nút gấp/mở: mũi tên 12 px `text-faint` (xoay 90° khi mở) · số mục `01` 12 px `text-muted` · tên 15 px đậm 600, xuống dòng được. Gấp thì thân mục không vẽ; trạng thái nhớ theo id (`lib/sectionState.ts`), dùng chung Xem trước và Editor. Ngăn bằng kẻ `line` 1 px dưới mỗi mục.

### Gập chi tiết mục Bài và nút Đặt lại cả widget (1.0)

Nâng cao: mục **Bài** gập phần thân thành một `details` + `.disclosure` (`SongFold.tsx`), dòng tóm tắt `text-xs` cắt bằng `truncate` (tên tệp âm thanh, độ lệch khi khác 0); đang tìm thiết lập thì tự mở. Cơ bản không gập. **Đặt lại cả widget** là `btn-ghost` có `RotateReset` ở cuối mục Thiết lập (không hộp thoại xác nhận vì hoàn tác được: Ctrl+Z một bước); tắt khi widget đã ở mặc định hoặc lớp khoá, ẩn khi đang tìm thiết lập.

### Nhóm thiết lập (`FieldSection` trong `WidgetSettings.tsx`, D-71)

Tiêu đề con trong mục Thiết lập: kẻ `line` 1 px phía trên, chữ 12 px `font-medium` `fg`, mũi tên gấp như `InspectorSection` (nhớ theo `<loại widget>.<nhóm>` bằng `sectionState`). Điều khiển của cả nhóm đứng bên phải tiêu đề: ô tick (bool) hoặc `Select` gọn tối đa 8.5rem (danh sách có giá trị Tắt), kèm ↺. Nhóm tắt hoặc không còn ô hiện: chỉ còn dòng tiêu đề, không mũi tên. Khai báo ở `WIDGET_SECTIONS` (`lib/widgetFields.ts`); Timeline keyframe dùng cùng nhóm.

### Đổi track theo đoạn (`TrackRangesEditor` trong `WidgetSettings.tsx`, T-52)

Dưới mục Track (chỉ ở Nâng cao): mỗi đoạn là một khung viền `line` 1 px, không bóng, đệm 8 px; hàng đầu hai ô `TimeField` (Từ, Đến; trống = hết bài) và nút × vùng bấm 24 px; hàng sau là các nút tên track bật/tắt (`aria-pressed`, tô `accent` khi bật, như chip lọc). Cuối danh sách: dòng báo chồng nhau (chữ `muted`) và nút Thêm đoạn dạng chữ có dấu +. Không màu mới.

### Tìm thiết lập (`SettingsSearchBox`, `SearchEmpty`, T-60)
Một dải ngay dưới thanh tiêu đề của inspector Xem trước và bảng Thuộc tính Editor: kẻ `line` dưới, lề ngang 16 px, ô `.field` cao 24 px chữ 12 px. Câu tìm ở `SettingsSearchContext` (App giữ, không lưu). Khi đang tìm: `InspectorSection` mở thân (không đổi trạng thái gấp đã nhớ), ẩn cả mục (`hidden`) nếu tên mục và chữ trong thân không khớp, ẩn nút "Thêm tuỳ chọn"; tên mục khớp thì giữ cả mục. Mục Thiết lập widget lọc từng ô theo nhãn của `WIDGET_FIELDS`. Không tô màu nhấn cho kết quả (One Signal); không có gì khớp thì một dòng `text-muted` cuối bảng. So khớp bỏ dấu, không phân biệt hoa/thường (`lib/settingsSearch.ts`).

### Hộp chọn chế độ lần đầu (T-60)
Dùng lại `ConfirmDialog` (testId `mode-choice`): nút Huỷ = **Tôi mới dùng** (Cơ bản, nhận tiêu điểm, Esc), nút chính = **Tôi đã quen phần mềm dựng hình** (Nâng cao). Không hiện khi `?agent=1`.

### Hộp thoại Xuất: kích thước tuỳ ý, đoạn, lớp (T-09, T-55)
Cùng lưới nhãn 7 rem · ô của hộp thoại. Tuỳ chỉnh: hai `NumberField` Rộng × Cao + ô tick "Giữ tỉ lệ khung video". Đoạn xuất: `.seg` Cả bài / Một đoạn, rồi hai `TimeField` Bắt đầu → Kết thúc. Lớp: `<details>` "Lớp (n/N)" với danh sách ô tick (cao tối đa 10 rem, cuộn). Lỗi chặn xuất (`text-danger`, `role=alert`) nằm trên ghi chú (`text-warning`); dòng Tên tệp `text-muted`, ngắt được ở mọi ký tự.

### Thanh chia panel (`Splitter`)
Vô hình khi nghỉ (đường kẻ `line` của panel là đủ); vùng bấm 8 px; rê hoặc đang kéo hiện vạch `line-strong` 2 px, focus bàn phím hiện vạch `focus`. `role="separator"` có `aria-valuenow/min/max`; mũi tên 8 px (Shift 32), Home/End, Enter thu gọn, nhấp đúp về mặc định.

### Dải panel thu gọn (`Rail`, `PanelChrome.tsx`)
Dùng chung cho thẻ Editor (Thuộc tính widget) và thẻ Xem trước (Phong cách video, Bảng chỉnh; profile `preview` của `lib/panelLayout.ts`: cột trái 168 px, 136–320).
Dải 36 px nền `surface`, cả dải là một nút mở: biểu tượng panel + tên chạy dọc 12 px `text-muted`; hover nền `surface-raised`. Dưới 1024 px là một hàng ngang.

### Timeline lớp (`LayerTimeline`, tầng 1, D-69)
- **Góc công cụ** (trên cột lớp, cao 28 px): nút **Thêm** (menu loại widget; cao 24 px như các nút biểu tượng cùng hàng), tách lớp (kéo cắt), gom precomp (hai khung chồng), rồi sau vạch chia: thu nhỏ, vừa cả bài, phóng to, hàng thấp hơn, hàng cao hơn (`.tog`).
- **Làn Phase** (24 px, nền `page` 40%): cột trái có cờ + "Phase" + số phase + nút +; mốc phase là vạch trái 2 px màu `text` kèm tên 11 px, kéo được, nhấp đúp đổi tên tại chỗ.
- **Dòng lớp** (24–64 px): tay nắm 6 chấm · biểu tượng precomp (lớp COMP) · tên 13 px (`text` khi chọn, `text-muted` khi không; gạch ngang khi ẩn) · ◆ mở keyframe (tô kín khi lớp có keyframe; lớp COMP: › mở precomp) · mắt · khoá. Dòng đang chọn: nền `surface-raised` + vạch `accent` 2 px bên trái. Cuối cột: hàng **Tất cả lớp** (mắt, khoá tổng).
- **Dải đoạn track** (`RangeStrip`, T-52): lớp có `trackRanges` thêm dải cao 8 px sát đáy hàng (thanh co lên tương ứng); mỗi đoạn là một ô viền `line-control` nền `surface-raised` (lớp đang chọn: viền `accent` + nền `accent` 15%), hai mép là tay nắm rộng 8 px kéo được (cùng cỡ tay nắm hiện dần, ngoại lệ có chủ ý của 24-Pixel Hit vì nằm trong hàng thấp), có focus bàn phím và mũi tên nhích; đoạn tới hết bài không có tay nắm cuối. Không hiện trong precomp.
- **Thanh** (clip): cao bằng hàng trừ 8 px, bo góc nhỏ, viền `line-control`, nền `surface-raised`, tên 11 px dính mép trái thanh (và dính mép trái **vùng nhìn** khi đầu thanh cuộn khỏi màn hình: `overflow-clip` + `position: sticky`, dịch thêm bề rộng cột lớp qua `--tl-tree`); đang chọn: viền `accent` + nền `accent` 15%. Hai mép 6 px là chỗ nắm cắt (hover hiện nền `line-control`). Keyframe của lớp hiện thành thoi 6 px `text-muted` ở đáy thanh. Lớp ẩn: thanh mờ 50%.
- **Hiện dần / ẩn dần** (T-113): tay nắm vuông 8 px viền `text`, nền `surface`, ở góc trên đầu/cuối thanh (hiện khi rê hoặc khi lớp đang chọn, hoặc luôn hiện khi đã có fade); dốc = vùng `page` 80% nhạt dần về giữa thanh + đường chéo 1,5 px `text-muted` (như Premiere). Chip khi kéo: "Hiện dần 0,5 s".
- **Bắt dính độ dài**: khi cắt mép, ngoài mép thanh khác còn dính vào độ dài của thanh khác; chip hiện "= <lớp> (<độ dài>)" thay cho thời điểm.
- **Làn Nhạc** (đóng sẵn): hàng tiêu đề 24 px có mũi tên gấp/mở như nhóm của tầng keyframe; mở ra là làn hợp âm rồi một làn mỗi track, cao 20 px, vẽ bằng một canvas đúng phần đang thấy: hợp âm là đoạn xen kẽ nền `surface-raised`, vạch trái `line`, tên 11 px `text-muted`; nốt là gạch cao 2 px màu đang dùng của track (kể cả màu riêng); track đang ẩn có làn trống. Làn không nhận chuột.
- **Hàng track** (T-127, cột trái, cao 20 px): tay nắm 6 chấm (`.hit`, vẽ 16 px) · ô màu `ColorField` kiểu `swatch` · tên 11 px (gạch ngang khi không hiện) · mắt · S · khoá (`.tog` vẽ 18 px). Mọi nút có vùng bấm 24 px qua `::after` (24-Pixel Hit), nhô ra hàng bên cạnh 2 px mỗi phía. Cùng Doc và lệnh với danh sách Track của Xem trước (`trackEdit` từ App); track khoá thì tay nắm, màu, mắt, S bị vô hiệu. Vạch thả khi kéo: 2 px `focus` như hàng lớp.
- **Trượt khi đổi thứ tự** (FLIP, `lib/useFlip.ts`): hàng lớp, làn của lớp và hàng track trượt từ chỗ cũ tới chỗ mới trong 150 ms (ease-out), chỉ khi thứ tự đổi; tắt khi `prefers-reduced-motion: reduce`. Danh sách Track của Xem trước trượt bằng framer-motion (`layout`, `MotionConfig reducedMotion="user"`).
- **Trong precomp**: phần thời gian lớp precomp không hiện được phủ nền `page` 70% (không nhận chuột). Dòng thông số trên sân khấu đổi thành "Trong precomp <tên>".
- Vạch phát, thước, vạch dẫn bắt dính và chip thời gian dùng chung kiểu với tầng keyframe (dưới).

### Menu thả xuống tự dựng và hộp thoại xác nhận (T-114, T-120)
- **Menu** (`AddMenu`, `HistoryMenu`): dùng `useMenuPlacement` (`lib/useMenuPlacement.ts`). Mặc định mở xuống dưới nút; thiếu chỗ phía dưới mà phía trên rộng hơn thì **lật lên** (`bottom-full mb-1`), và chiều cao luôn giới hạn để menu nằm trong cửa sổ (cuộn trong menu). Menu nằm trong vùng cuộn (như menu **Thêm** ở Timeline) phải dựng bằng `createPortal` + `useMenuPlacement(..., { anchor, fixed: true })` (`position: fixed`): menu `absolute` lật lên trong vùng `overflow` bị cắt mất. Mọi menu tự dựng mới phải dùng hook này; ô chọn gốc `<select>` do trình duyệt tự đặt vị trí.
- **Hộp thoại mẫu Chữ** (`TextDialog`, D-78): nền phủ và hộp như hộp thoại xác nhận nhưng `role="dialog"`, `max-w-2xl`, nút đóng `.tog` ✕ ở góc. Hai cột: danh sách mẫu chia nhóm (tiêu đề nhóm 11 px `text-muted`, mục cao `--hit`, chữ `text-xs`, mục đang xem tô `bg-raised`) và ảnh xem trước (`SceneCanvas` trong khung viền `line`, chú thích tên mẫu `text-xs text-muted`). Rê chuột hoặc tiêu điểm đổi ảnh xem trước; **bấm một lần là thêm** (không cần đúp); ↑/↓ đi giữa các mẫu; Esc hoặc bấm ra ngoài hộp = đóng không thêm. Tiêu điểm vào mẫu đầu, Tab xoay vòng, đóng xong trả tiêu điểm.
- **Hộp Mở gói preset** (`PackPreviewDialog`, T-31): mở gói `.dawviz-preset.zip` một preset bằng ô dấu cộng thì hỏi trước khi áp, vì gói là của người khác. Cùng khung `ConfirmDialog` (nền phủ `black/50`, tiêu điểm vào **Huỷ**, Esc = Huỷ, Tab xoay vòng) nhưng `role="dialog"`, `max-w-md`, cuộn khi thấp. Từ trên xuống: ảnh xem trước (`max-h-48`, viền `line`, nền `surface-raised`) kèm chú thích `text-xs text-muted` nói ảnh do tác giả kèm (có thể không khớp) hay dựng tại chỗ trên bài mẫu; `<dl>` lưới 7 rem · nội dung (Tên, Tác giả, Giấy phép, Loại, Tài nguyên, Mô tả nếu có); cảnh báo `text-warning` cho trùng băm, trùng tên, thiếu ảnh; dòng `text-muted` "chưa kiểm duyệt, chưa đổi gì"; hàng nút Huỷ · Áp dụng (nút chính). Huỷ không đổi scene, không thêm bước hoàn tác, chưa thêm tài nguyên nào; API agent (`addPreset`) áp thẳng, không hiện hộp. Ô tick **Kèm ảnh xem trước** của `SharePreset` (bật sẵn) dùng kiểu ô tick của biểu mẫu, `text-xs`.
- **Hộp thoại xác nhận** (`ConfirmDialog`): chỉ cho thao tác làm **mất** thứ không tự khôi phục được (vd. gỡ precomp làm mất hoạt hình của lớp precomp); thao tác hoàn tác được thì không hỏi. Nền phủ `black/50`, hộp `max-w-sm`, `role="alertdialog"`, tiêu điểm vào nút **Huỷ** (chọn an toàn), nút xác nhận kiểu chính, Esc = Huỷ, Tab xoay vòng trong hộp. Không dùng `window.confirm`.
- **Thanh Kiểu** (mục Chữ, `StyleBar` trong `TextPanel`, T-126): một hàng lưới như các ô khác của mục Chữ: nhãn · ô chọn kiểu (`Select`, nhóm `optgroup` "Trong dự án" rồi "Thư viện của tôi") kèm chấm • 14 px màu `text` khi chỗ chữ có ghi đè (chú thích "Đã sửa N thuộc tính so với kiểu") · nút `.tog` ⋯ ở cột 24 px của ↺. Menu ⋯ theo mẫu menu trên (portal + `fixed`, neo vào cả hàng, rộng 16rem): mục không dùng được vẫn nhận tiêu điểm (`aria-disabled`, chữ `text-faint`) và có chú thích vì sao; vạch `line` tách nhóm kiểu của dự án với nhóm thư viện; "Xoá khỏi thư viện…" đổi menu thành danh sách kiểu của thư viện, mục đầu "‹ Quay lại". Đặt tên/đổi tên dùng ô nhập ngay dưới hàng (Enter lưu, Esc huỷ). Ngoại lệ có chủ ý của quy tắc hộp xác nhận: **Xoá kiểu** đang được dùng vẫn hỏi (dù hoàn tác được) vì đổi nhiều chỗ trong dự án cùng lúc; xoá khỏi thư viện hỏi vì không hoàn tác được.
- **Dấu cắt `Crop`** (khung bản in thử) chỉ vẽ khi `ui.proofFrame` bật; áp cho mọi nơi dùng (khung xem trước, khung Chỉnh sửa, tờ Cài đặt, ô thả tệp). Không còn dải xám bên phải khung xem trước.
- **Khoá lớp**: lớp đã khoá thì mọi ô sửa của nó ở bảng bên phải phải `disabled` (kể cả **Hiện trong video**, Nhân bản, Bắt dính khi mọi lớp chọn đã khoá); chỉ ô **Khoá trên khung** còn bật để mở khoá. Ô chỉ để xem (vd. chọn kiểu chữ nào đang hiển thị) được giữ.

### Dán preset (`PastePreset`, cột Phong cách video)
Nút ghost viền `line-control` cả bề rộng dưới ô dấu cộng; mở ra là nhãn 12 px `text-muted`, ô nhiều dòng (`.field`, chữ đơn cách 11 px, 5 dòng, kéo cao được), hàng nút **Thêm preset** (chiếm phần lớn) + **Huỷ**. Ctrl+Enter thêm, Esc đóng.

### Dải agent (`?agent=1`)
Một dòng 12 px trên cùng, viền dưới `guide` 60%, nền `guide` 10% (màu của lớp chỉnh sửa, không phải màu nhấn): báo AI agent có thể điều khiển cửa sổ. Chỉ có khi URL có `?agent=1`.

### Timeline và keyframe (`TimelinePanel`, `KeyframeTimeline`)
- **Thanh tiêu đề** cao 36 px: nút panel, tiêu đề 13 px đậm 600, rồi breadcrumb 12 px (Timeline chính › precomp › Keyframe · lớp): mục bấm được `text-muted` gạch chân khi hover, mục cuối `text`. Thông báo theo tình huống (vd. không có gì để tách) là một dải viền `warning` dưới thanh tiêu đề, có nút ×.
- **Góc công cụ** (trên cột cây, cao 28 px): lọc "chỉ thuộc tính đang animate", thu nhỏ, vừa cả bài, phóng to (`.tog`).
- **Thước**: nền `surface`, vạch chính `line-control` + nhãn 11 px `text-muted` số đều, vạch phụ `line`. Đầu vạch phát là ngũ giác nhỏ màu `text`; vạch phát dọc 1 px màu `text` (không màu nhấn, không phát sáng).
- **Dòng Biến đổi**: Vị trí (x + y chung một dòng, hai ô giá trị, một hình thoi cho keyframe cùng thời điểm), Tỉ lệ (%), Xoay, Độ đục; nhãn ngắn, không đơn vị dài. Rộng/Cao chỉ hiện khi đã animate.
- **Dòng cây** (24 px): đồng hồ · tên 12 px (`text` khi đang animate, `text-muted` khi không; cắt bằng `…` kèm chú thích, cột cây đổi cỡ được) · giá trị tại vạch phát (ô số 60 px khi có keyframe, chữ `text-muted` khi đứng yên, "Theo nhạc" khi binding) · ◀ ◆ ▶ (tam giác đặc, 24 px). Dòng đang chọn: nền `surface-raised` + vạch `accent` 2 px bên trái (như Lớp).
- **Keyframe**: ô 10 px viền 1,5 px. Hình dạng mang thông tin cách đi tiếp: thoi (xoay 45°) = đều, vuông = giữ rồi nhảy, tròn = cong mượt. Chưa chọn: viền `text-muted`, nền `surface`, hover viền `text`. Đang chọn: nền và viền `accent`. Chấm 2 px `text-muted` dưới keyframe = gắn theo nhạc. Vùng bấm 24 px.
- **Đoạn nối** giữa keyframe: 1 px `line-control` 70%; sau keyframe "giữ rồi nhảy" là nét đứt.
- **Binding**: thanh cao 12 px, viền `line-control`, nền `surface-raised`, chữ 11 px "Theo nhạc · nguồn".
- **Vạch dẫn bắt dính**: 1 px `guide` (như đường gióng trên khung) phủ hết các làn khi keyframe hoặc vạch phát đang bắt vào một mốc. Mốc keyframe trên thước: thoi 4 px `text-muted`.
- **Chip thời gian khi kéo**: nền `surface-raised`, viền `line-control`, 11 px số đều, nằm trên keyframe.

### Graph Editor (`GraphEditor`, chế độ Đồ thị của Timeline)
- **Chuyển chế độ**: nhóm nút `.seg` "Danh sách / Đồ thị" ở mép phải thanh tiêu đề Timeline (chỉ hiện khi panel mở và có widget). Chế độ nhớ trong localStorage; vùng chọn keyframe dùng chung hai chế độ. Thành phần tải lười, khung chờ giữ nguyên chiều cao panel.
- **Thanh công cụ** (một hàng, xuống dòng khi hẹp): tên dòng 12 px đậm 500 · `.seg` Giá trị/Tốc độ · `.tog` vừa đường cong · vạch chia `line` · nút `.btn-ghost` Sao chép easing, Dán easing, Thư viện easing · bên phải: Vào/Ra, mỗi phía hai ô số (vận tốc 64 px, ảnh hưởng 56 px).
- **Vùng vẽ**: thước 22 px nền `surface` như thước Timeline (nhãn 11 px số đều); trục giá trị bên trái 48 px, nhãn 11 px `text-muted`; lưới `line` 50–60%, đường 0 đậm hơn. **Đường cong không dùng màu nhấn**: đường đầu 2 px `text`, đường thứ hai (y của Vị trí) 1,5 px `text-muted` nét đứt, tên trục 11 px ở mép phải.
- **Keyframe**: ô vuông 9 px viền 1,5 px (chưa chọn: nền `surface`, viền `text-muted`; đang chọn: nền và viền `accent`), vùng bấm 24 px, focus viền `focus`. **Tay cầm** như `EaseGraph`: vạch `line-control`, chấm r 4,5 nền `surface` viền `text`, vùng bấm r 12.
- **Vạch phát** 1 px `text`; **vạch dẫn bắt dính** 1 px `guide` (dọc khi bắt thời điểm, ngang khi bắt giá trị tròn); **chip khi kéo** như chip thời gian của Timeline (thời điểm · giá trị, hoặc vận tốc · ảnh hưởng).
- **Thư viện easing**: hộp nổi 256 px mở **lên trên** nút (panel nằm sát đáy màn hình), viền `line-control`, không bóng; mục 24 px gồm hình thu nhỏ 24 px (đường `text` trên nền `bg`) + tên; nhóm "Đã lưu" (có nút × bỏ) và "Dựng sẵn". Esc hoặc nhấp ra ngoài để đóng.

### Animation Inspector (`AnimationInspector`, `EaseGraph`)
Mục 01 của cột Thiết lập khi Timeline đang chọn keyframe hoặc hàng; các mục sau lùi một số. Đồ thị đường cong vuông, rộng tối đa 15rem, nền `bg`, viền `line-control`: khung 0..1 và đường chéo "đều" bằng `line` (đứt), đường cong thật 2 px màu `text` (mờ `text-faint` khi nhiều giá trị), tay cầm là vạch `line-control` + chấm tròn nền `surface` viền `text`; tay nắm mờ 50% khi đường cong hiện tại không phải bezier. **Không dùng màu nhấn** trong đồ thị. Dưới đồ thị: ô chọn đường cong có tên, 4 ô số x1 y1 x2 y2 (D-49: mọi điều khiển kéo có ô số), "Giữa các keyframe", "Sau keyframe cuối", nút xoá. Nhiều keyframe khác nhau thì ô ghi "Nhiều giá trị".

### Named Rules
**The Shape-Carries-Meaning Rule.** Hình dạng keyframe là thông tin (cách đi tiếp), không phải trang trí; không thêm hình dạng hay màu nào chỉ để đẹp.

**The Timeline-Is-Quiet Rule.** Timeline lặp lại hàng chục lần một hàng: mọi trạng thái "bật" trên hàng dùng đổi màu biểu tượng/chữ, không hộp viền; màu nhấn chỉ cho keyframe và dòng đang chọn.

## Do's and Don'ts

### Do:
- **Do** để khung preview luôn hiển thị đúng preset video (mặc định "Bản in" nền trắng) ở cả theme sáng lẫn tối.
- **Do** khai báo theme chỉ bằng các token màu `bg`, `surface`, `surface-raised`, `line`, `line-control`, `line-strong`, `text`, `text-muted`, `text-faint`, `accent`, `accent-text`, `focus`, `selection`, `danger`, `warning`, `success`, `scrub-played`, `scrub-rest`, `waveform`, `guide`; thiếu token nào thì lấy của theme mặc định.
- **Do** kiểm AA tự động khi nạp theme (chữ và `accent` 4,5:1 trên ba nền, `accent-text`/`accent` 4,5:1, `line-control` và `guide` 3:1) và từ chối cả theme nếu trượt.
- **Do** phân vùng bằng đường kẻ 1 px và đánh số mục `01`, `02`, `03` ở inspector.
- **Do** đặt mọi số liệu bằng chữ số đều, căn phải; mọi thanh trượt có ô số.
- **Do** làm hover của nút chính bằng vòng `line-strong` cách nút 2 px; chỉ dùng các kiểu tô nhạt đã có luật kiểm trong `STATE_RULES` (`accent/15`, `accent/10`, `danger/10`, `warning/10`).
- **Do** tự host mọi phông và đưa mọi chữ qua `locales/`.
- **Do** gọi phong cách khung video là "Video styles" / "Phong cách video", và theme app là "Giao diện ứng dụng".
- **Do** đặt khoá (lock) chỉ ở danh sách lớp của Editor; dòng track ở Preview có tay nắm kéo, ô màu, mắt, `S`, số nốt.
- **Do** cho panel mới của Editor đổi cỡ bằng `Splitter` và thu gọn được; dùng `lib/panelLayout.ts` cho giới hạn, không tự đặt cỡ cố định.
- **Do** để mục inspector mới đi qua `InspectorSection` (đánh số, gấp được); đừng tự vẽ tiêu đề mục.
- **Do** vẽ lớp chỉnh sửa của Editor (khung chọn, tay nắm, đường gióng, dấu khoảng cách đều) bằng một màu `guide` trên nền trắng của tay nắm; chip số đo trên khung nền trắng, chữ `#1C1C1A`, viền `guide`. Đường gióng nét liền; khung chờ của widget là chấm mảnh nhạt. Lớp này nằm trong bàn đệm quanh khung và không bao giờ vào canvas (T-68).

### Don't:
- **Don't** dùng nền xanh đen với màu nhấn xanh dương điện tử, gradient, kính mờ, phát sáng, thẻ bo góc có bóng xếp lưới đều, nút viên thuốc ở mọi nơi (mẫu "AI slop" của giao diện khung hiện tại, UI-DIRECTION mục 2).
- **Don't** đảo khung preview thành nền tối khi theme app tối.
- **Don't** dùng hơn một màu nhấn trên một màn hình.
- **Don't** dùng phông mono cho nhãn (hướng B) hoặc chữ khổng lồ làm trang trí (hướng F).
- **Don't** dùng nhãn bọc trong ngoặc kiểu `[IN HOA]`.
- **Don't** nhận CSS tuỳ ý trong theme, hoặc cho theme đổi phông, cỡ, khoảng cách, bố cục.
- **Don't** dùng `line` làm viền duy nhất của điều khiển, hoặc dùng màu cam của màu nhấn cho đường gióng.
- **Don't** tô màu nhấn cho vạch phát, đường cong easing hay keyframe chưa chọn; không phát sáng keyframe (ảnh thử AI của Timeline có cả hai, là phản mẫu).
- **Don't** để phím Delete/Ctrl+A trong Timeline lọt ra Editor (xoá hay chọn widget).
- **Don't** làm nhạt nền nhấn khi hover (`accent/90`): chữ trắng trên Đồng sáng chỉ còn 4,39:1.
- **Don't** dùng tên, bài hát hay nhận diện của kênh tham chiếu trong preset "Bản in".
- **Don't** dùng ảnh thử AI trong UI-DIRECTION mục 4 như ảnh chụp sản phẩm hay như bản vẽ chi tiết phải chép theo.
