# Định hướng hình ảnh: khung preview và giao diện web

| Phiên bản | Ngày | Nội dung |
| :--- | :--- | :--- |
| v0.1 | 2026-11-13 | Chốt hướng khung preview theo ảnh tham chiếu "usagin" (D-51). Chẩn đoán vì sao giao diện web hiện trông "AI slop". Bộ prompt sinh ảnh để thử các hướng giao diện web; **chưa chọn hướng web**. |
| v0.2 | 2026-11-13 | Ghi kết quả vòng 1 (ChatGPT 4 khung, Gemini Swiss sáng). Chốt khung bố cục: ba thẻ Preview / Editor / Settings, cách sắp Cơ bản/Nâng cao theo REQ-UI-13 (mục 3.7). Bộ prompt vòng 2 cho 6 phong cách, dùng kèm tệp đính kèm, mỗi phong cách có cả theme sáng và tối (mục 3.8). |
| v0.3 | 2026-11-13 | Ghi kết quả vòng 2 (6 phong cách × 4 khung, Gemini; bảng preset của ChatGPT). Chốt: theme giao diện **chỉ đổi màu** qua bộ token cố định (D-52, mục 5). Hệ quả: 6 phong cách gộp thành **một cấu trúc + nhiều bảng màu**; đề xuất cấu trúc và vòng 3 (mục 5.3, 6). |
| v0.6 | 2026-11-13 | Chốt giá trị nhóm trạng thái khi làm T-48 (`danger`, `warning`, `success`, `selection`) và các token dẫn xuất (`focus`, `scrub-played`, `scrub-rest`, `waveform`), mục 5.4. Giá trị nằm trong `apps/web/src/index.css`; test đọc tệp đó và kiểm AA cho 4 bảng màu × sáng/tối. |
| v0.5 | 2026-11-13 | Kiểm tương phản AA bảng 5.4 và chỉnh chỗ trượt: `text-faint` đạt 4,5:1, thêm token `line-control` (viền điều khiển, 3:1), làm đậm `accent` sáng của Studio cam, Đồng, Riso hồng để đặt được trên `bg`. Ba quy tắc AA (mục 5.4). `guide` đổi sang xanh mòng két `#008C9E`, khác tông mọi màu nhấn (sửa SRS REQ-GRAPHICS-02). Quyết định: BRD D-55. |
| v0.4 | 2026-11-13 | **Chốt cấu trúc giao diện web D + A + E** (D-53, mục 5.3) và bảng màu dựng sẵn (mục 5.4). Ghi nguyên tắc sản phẩm "sức mạnh của trình dựng thật, mặc định đơn giản" (D-54, mục 7): xoay tự do mọi widget từ 1.0, spectrum đổi hướng cột. |
| v0.7 | 2026-12-01 | **Thiết kế lại cho 1.1 (D-82):** giao diện web và màn hình Thư viện sẽ dùng chung một thế giới thị giác mới; D-53 (mục 5.3) chỉ còn áp dụng cho 1.0. Ứng viên, ràng buộc giữ nguyên và các bước ở mục 8. |
| v0.8 | 2026-12-01 | **Chốt hướng 1.1: Datamatics** (D-82), có nền tối và nền trắng; giữ giao diện 1.0 ở `/app/1.0/` (D-83). Ghi kết quả hai vòng chọn hướng (mục 4), bảng token nháp và ảnh phác thảo (mục 8.5), giao diện cũ (mục 8.6). |

Tài liệu này có hai phần tách bạch:

- **Khung preview** (video người dùng xuất ra, vẽ bằng Render Core): **đã chốt hướng** ở mục 1.
- **Giao diện web** (thanh trên, bảng chỉnh, danh sách track bao quanh preview): **đang thử**. Mục 3 là bộ prompt; mục 4 là nhật ký thử và chỗ ghi hướng được chọn.

Hai phần không được lẫn vào nhau: theme web (REQ-UI-10) không đổi khung video, và preset khung video không đổi theme web.

---

## 1. Khung preview: hướng "Bản in" 🟡 đã chốt hướng, chưa làm (D-51)

### 1.1 Tham chiếu
Ảnh tham chiếu: khung 1:1 (1080×1080) nền trắng của kênh Usagin, bài "The Last Dice". Chỉ lấy **ngôn ngữ trình bày** (bố cục, cách dùng màu, kiểu chữ); không dùng tên kênh, tên bài hay logo của họ trong preset mặc định. Tên preset: **"Bản in" / "Paper"**.

Tinh thần: giống một trang bản nhạc in, không phải màn hình game. Nền trắng, nốt là những thanh xám phẳng không phát sáng, **một màu nhấn duy nhất là vạch phát đỏ mảnh**, mọi thông tin phụ là chữ xám nhỏ đặt ở bốn góc. Khoảng trắng lớn là chủ ý.

### 1.2 Phân rã thành widget
Toạ độ ước lượng từ ảnh tham chiếu, đơn vị pt trên khung 1080×1080 (REQ-GRAPHICS-00). Đây là giá trị khởi đầu cho preset, sẽ chỉnh bằng mắt khi dựng.

| Thành phần trên ảnh | Widget | Yêu cầu | Giá trị khởi đầu | Còn thiếu so với SRS / mã hiện có |
| :--- | :--- | :--- | :--- | :--- |
| Nền trắng | Canvas | REQ-GRAPHICS-00 | `#FFFFFF` | Không |
| Nốt đã phát xám đậm, nốt sắp tới xám nhạt, không glow | Piano Roll | REQ-WIDGET-01, REQ-GRAPHICS-07 | x 80, y 150, w 690, h 770; nốt đã phát `#383838`, sắp tới `#C4C4C4`, cao ≈ 11 pt, bo 1 pt, glow 0; không bàn phím | **Màu theo trạng thái nốt** (đã phát / đang phát / sắp tới) là ba màu riêng. Hiện chỉ có `opacity` và `inactiveOpacity` (hai mức độ đục cùng một màu). Cần thêm vào `NoteStyle` hoặc dùng template nốt bốn pha (REQ-GRAPHICS-10). |
| Nốt sắp tới chỉ hiện một đoạn ngắn trước vạch | Piano Roll | REQ-WIDGET-01 | `playheadPositionRatio` ≈ 0,84; `lookaheadSeconds` 1 | Không; làm được bằng khung widget hẹp hơn khung hình. |
| Vạch phát đỏ mảnh | Piano Roll | REQ-GRAPHICS-16 | `#E06666`, 1,5 pt, không glow, vẽ trên nốt | Không |
| "The Last Dice" + "Usagin" | Track Info | REQ-WIDGET-02 | tiêu đề 72 pt, nghệ sĩ 28 pt, đen, căn trái tại (75, 40) | Widget chưa có renderer (⚪); Render Core chưa có primitive chữ (TECHNICAL-DESIGN 5.1). |
| "Num played notes: 1271/1917 (66.30%)" và dòng events | Event Counter | REQ-WIDGET-03 | xám `#777`, 22 pt, căn phải tại x 1008 | **Mẫu nhãn tự sửa** (`Num played notes: {played}/{total} ({pct})`, 2 chữ số thập phân). SRS mới có bật/tắt trường. |
| "Note: E3 (Vel: 82) Note: E4 … < Track 1" | Live Note Trigger | REQ-WIDGET-04 | xám `#888`, 15 pt, một dòng, căn phải | **Kiểu một dòng ngang** và hậu tố tên track. SRS mô tả danh sách dọc. |
| "time 001 35 083" / "beat 037 06 093" + hai vạch nhỏ | Time & Bar Counter | REQ-WIDGET-05 | 18 pt, nhãn chú thích 11 pt phía trên-phải, góc dưới trái | **Định dạng chia nhóm có số 0 đứng đầu** và **thanh nhỏ tiến độ trong beat/bar**. SRS mới có `mm:ss.sss` và `1.1.000`. |
| "E7/G#" + "Notes: G#2 E3 D4 E4 G#4 B4" | Chord Detection | REQ-WIDGET-06 | tên hợp âm 34 pt đen, danh sách nốt 17 pt, căn phải góc dưới | **Luôn hiện danh sách nốt kèm tên hợp âm**. SRS chỉ hiện danh sách nốt khi không nhận diện được. |
| Thanh xám dưới cùng + "1:35 / 2:34" nhỏ | Progress Bar | REQ-WIDGET-08 | y 1048, cao 12 pt, phần đã qua `#CCCCCC`, không vẽ nền rãnh; chữ 7 pt `#BBB` | Không (SRS đã có màu nền/tiến độ và thời gian). |
| Phông chữ | Mọi widget chữ | REQ-WIDGET-02, TECHNICAL-DESIGN 5.5 | Tiêu đề và hợp âm: grotesk hình học (Space Grotesk, OFL); chữ phụ: grotesk trung tính | Phông phải tự host và `FontFace.load()` xong trước khung đầu (5.5). |

### 1.3 Biến thể tỉ lệ khung
Preset "Bản in" cần cả 16:9 và 9:16 (REQ-GRAPHICS-04). Nguyên tắc giữ khi đổi tỉ lệ: thông tin phụ luôn bám bốn góc, vùng nốt chiếm khoảng 65% bề rộng ở 16:9 và giữ khoảng trắng phía sau vạch phát. Chưa có ảnh tham chiếu cho hai tỉ lệ này; có thể sinh thử bằng prompt ở mục 3.5.

### 1.4 Thứ tự làm đề xuất
1. Primitive chữ trong `drawPrimitives` (kèm nạp phông) vì 5/6 widget còn lại cần nó.
2. Màu nốt theo trạng thái (đã phát / đang phát / sắp tới).
3. Track Info, Event Counter, Chord Detection, Progress Bar, Time & Bar Counter, Live Note Trigger.
4. Preset "Bản in" 1:1, rồi 16:9 và 9:16.

Các mục "Còn thiếu" ở bảng 1.2 đã đưa vào SRS v1.4 (REQ-WIDGET-02…06, REQ-GRAPHICS-07) ngày 2026-11-13 (T-69, bước 0). Thiết kế primitive chữ và nạp phông: TECHNICAL-DESIGN 5.7; dữ liệu dấu nhịp cho Bar.Beat: 5.8.

---

## 2. Giao diện web: vì sao đang trông "AI slop"

Sau đợt chỉnh 2026-11-12, giao diện đã gọn và đồng bộ hơn, nhưng vẫn là **mẫu mặc định của dashboard do AI sinh**: nền xanh đen, màu nhấn xanh dương điện tử, thẻ bo góc có bóng xếp lưới đều, nút viên thuốc, phông Inter, phát sáng. Không có gì sai, nhưng cũng **không có quyết định nào mang tính riêng**, nên mắt nhận ra ngay "mẫu chung".

Điểm chung của các ảnh tham chiếu ưng ý (hai ảnh từ impeccable: Verex, Alphabet Storm):

| Đặc điểm | Ở tham chiếu | Ở giao diện hiện tại |
| :--- | :--- | :--- |
| Giọng chữ | Một phông display rất mạnh (cao hẹp in hoa, hoặc grotesk siêu đậm) + nhãn nhỏ in hoa giãn chữ hoặc mono | Một phông Inter cho mọi thứ |
| Màu | Đơn sắc + đúng một màu nhấn có ý nghĩa (đồng, đen mực) | Xanh dương cho mọi thứ tương tác |
| Phân vùng | Đường kẻ mảnh 1 px, cột, đánh số mục 01–05 | Thẻ nổi có bóng |
| Nhân vật chính | Nội dung (áo choàng, chữ thành bão) chiếm phần lớn khung | Preview chỉ là một ô trong lưới |
| Trang trí | Có nghĩa: số liệu kỹ thuật, chú thích, đường dẫn chỉ | Phát sáng, bo góc, không mang thông tin |

Hai ảnh sinh bằng Gemini có ý hay (đồng trên đen; bản sáng kiểu "field notes"; đặt dải thông tin dưới sân khấu) nhưng **quá nhiều hộp và nhãn `[IN HOA TRONG NGOẶC]`**, chữ bị méo, nên chỉ dùng để lấy màu và bố cục, không chép nguyên.

**Hệ quả cho prompt:** mỗi hướng phải nêu rõ (1) một phông display, (2) đúng một màu nhấn, (3) cách phân vùng không dùng thẻ bóng đổ, (4) preview "Bản in" trắng là nhân vật chính.

---

## 3. Bộ prompt sinh ảnh giao diện web

### 3.1 Cách dùng
- Prompt viết **tiếng Anh** vì các mô hình sinh ảnh hiểu và viết chữ tiếng Anh tốt hơn hẳn.
- Mỗi lần: dán **khối chung (3.2)** + **một hướng (3.3)** + **khối tránh (3.4)**. Sinh 2–4 ảnh mỗi hướng.
- Nên thử cùng prompt trên ít nhất hai công cụ (ví dụ Gemini và một công cụ khác) vì mỗi mô hình có "gu" riêng.
- Chữ trên ảnh sinh hay bị méo; đánh giá **bố cục, màu, nhịp, phông**, không đánh giá nội dung chữ.
- Ghi lại ảnh đã thử ở mục 4 (hoặc gửi ảnh, mình ghi).

### 3.2 Khối chung (luôn dán)
```text
High-fidelity UI design screenshot of a desktop web app, 16:9, 1440x900 viewport, flat front view, no device frame, no perspective, no hands, crisp and legible small text, realistic production UI that could be built with HTML and CSS.

Product: "DAW Visualizer", a tool that turns a music project file into a piano-roll video.

Layout and content (keep these exact labels, keep text minimal):
- Slim top bar: wordmark "DAW Visualizer", file name "night-train.als", a "Basic | Advanced" switch, button "Open file", primary button "Export video", language "EN".
- The hero: a large square video preview occupying most of the left two thirds. Inside the preview, a minimalist white paper frame: large black title "Night Train", small artist line "Demo Artist" under it, flat dark-grey horizontal note bars on the left half, a few light-grey upcoming notes, one thin red vertical playhead line, tiny grey counters at top right "Played notes 1271/1917 (66.30%)", chord name "E7/G#" at bottom right, time "01 35 083" at bottom left, a thin grey progress line along the bottom edge. No glow inside the preview.
- Directly under the preview: transport row with a play button, "1:35 / 2:34", and a scrub line.
- Right column inspector titled "Note style": preset options "Paper", "Neon", "Flat", "Outline", then six labelled sliders each with a small numeric field (Opacity, Upcoming opacity, Note height, Corner radius, Glow, Outline).
- Below the inspector or below the preview: a compact list of 6 tracks ("Pad Chords", "Sub Bass", "Lead Melody", "Arpeggiator", "Bells", "Drums"), each row with a colour swatch, visibility eye toggle, solo "S" toggle and note count.
```

### 3.3 Các hướng (chọn một, dán sau khối chung)

**A. Bản in Thuỵ Sĩ** (Swiss / International Typographic Style; hợp với preview nhất)
```text
Visual direction: Swiss International Typographic Style. Off-white paper background #F4F3EF, black ink text, exactly one accent colour: signal red #E5322D, used only for the playhead, the primary button and the active state. Typography: a neo-grotesk display face (like Neue Haas Grotesk or Space Grotesk) set large and tight for section headings, small uppercase labels with wide letter-spacing for metadata. Strict 12-column grid, generous margins, alignment to a visible baseline. Regions separated by 1px black hairline rules, not by cards or shadows. Sections numbered 01, 02, 03 in small type. The square preview sits on the page like a printed plate with a short caption beneath it. Calm, precise, editorial.
```

**B. Sổ đo hiện trường / Risograph**
```text
Visual direction: field-notes notebook meets risograph print. Warm paper background #ECE8DE with a very faint graph-paper grid. Text in a monospaced typewriter face (like IBM Plex Mono) for labels and values, with one condensed sans for headings. Exactly one riso ink accent: fluorescent pink #FF48B0 (or riso blue #0078BF), used only for active states, the playhead and the primary button; slight misregistration only on the large heading. Inspector looks like a lab form: underlined input fields, small checkbox squares, hand-numbered rows. Hairline dividers, no shadows, no rounded cards. Tactile but clean.
```

**C. Obsidian và đồng** (lấy từ tham chiếu Verex; theme tối)
```text
Visual direction: luxury technical, dark. Near-black background #0E0D0C with subtle warm undertone, warm brass accent #B8955A used for hairline rules, thin annotation arcs, numbered navigation and the primary button outline. Typography: a tall condensed display face in uppercase with wide tracking for headings, small wide-tracked uppercase labels for metadata, values in a refined monospace. A vertical numbered navigation at the far left (01 Preview, 02 Style, 03 Tracks, 04 Export) with a thin brass line and a dot on the active item. The white square preview is presented like a lit museum print on a black wall, with fine brass leader lines labelling "Title", "Playhead" and "Chord". No glow, no gradients, no glass.
```

**D. Phần cứng studio** (Dieter Rams / thiết bị âm thanh hiện đại)
```text
Visual direction: modern audio hardware, Dieter Rams influence. Light warm grey panels #E4E3DF on a slightly darker body #D6D5D0, black text, exactly one accent: signal orange #FF5A1F for the play button, active toggles and the playhead. Small monospaced labels printed above controls like silkscreen on a device, module numbers (M1, M2, M3) in corners. Sliders look like flat hardware faders with tick marks, toggles are small square buttons with a tiny LED dot. Flat surfaces, crisp 1px dividers, no skeuomorphic textures, no shadows except a very subtle 1px inset. Dense but very orderly.
```

**E. Phòng tối / bản in thử**
```text
Visual direction: darkroom and print proof. Charcoal shell #1A1A1A, mid-grey panels #232323, text in light grey. The white square preview is shown as a print proof: thin crop marks at its corners, small registration marks, a strip of grey-scale swatches beside it, and technical metadata in tiny monospace along its margins ("1080 x 1080 · 30 fps · 00:01:35.083 · Paper"). Exactly one accent: amber safelight #D9822B for the primary button and active states. Inspector is monochrome with hairline dividers and right-aligned tabular numbers. No glow, no cards with shadows.
```

**F. Tạp chí chữ** (lấy từ tham chiếu Alphabet Storm)
```text
Visual direction: bold typographic editorial, monochrome. Pure white background, black text. One huge, extra-bold condensed grotesk heading set across the top-left ("NIGHT TRAIN" or the app name), very tight leading. Asymmetric editorial layout: preview large on the right, a narrow left rail with small navigation and live stats. A bottom band split into four modules by thin vertical rules: "Tracks", "Chord", "Style", "Export", each with a small uppercase label, one key figure and an arrow link. Primary button solid black, secondary button outlined black. No colour except the red playhead inside the preview.
```

### 3.4 Khối tránh (luôn dán cuối)
```text
Avoid: generic SaaS dashboard look, navy background with electric-blue accents, purple or blue gradients, glassmorphism, neon glow, drop-shadowed rounded cards everywhere, pill-shaped chips everywhere, emoji, stock 3D illustrations, fake charts, lorem ipsum, labels wrapped in [BRACKETS], more than one accent colour, cassette tapes or other decorative props, text that is garbled or nonsense.
```

### 3.5 Prompt phụ

**Cặp sáng/tối cho hướng đã ưng** (REQ-UI-10 bắt buộc có cả hai theme):
```text
Show the same desktop web app screen twice side by side, left in a light theme and right in a dark theme, identical layout and content. Keep the same single accent colour in both themes. The square white "paper" video preview stays white in both themes, because it is the video output, not part of the app theme. [paste the shared block and the chosen direction here]
```

**Biến thể khung preview "Bản in" ở tỉ lệ khác:**
```text
A single video frame, flat, no UI around it, 1920x1080 (then try 1080x1920). Minimalist white "paper" piano-roll music visualization: white background, large black geometric-grotesk title "Night Train" with a smaller artist line "Demo Artist" at top left; flat dark-grey horizontal note bars for notes already played, light-grey bars for the few upcoming notes; one thin red vertical playhead line; tiny grey counters at top right "Played notes 1271/1917 (66.30%)"; a large chord name "E7/G#" with a small line "Notes: G#2 E3 D4 E4 G#4 B4" at bottom right; time counters "01 35 083" and "037 06 093" with tiny captions at bottom left; a thin light-grey progress bar along the bottom. Lots of white space. No glow, no gradients, no shadows, no grid lines.
```

### 3.6 Tiêu chí chọn
Một hướng được chọn khi đạt được hết:

1. Preview trắng vẫn là thứ nổi nhất màn hình, giao diện không tranh chỗ.
2. Có bản sáng và tối đều đẹp (REQ-UI-10), cùng một màu nhấn.
3. Đọc được nhãn 12–13 px ở bảng chỉnh; số liệu căn phải, chữ số đều (tabular).
4. Vẫn đứng được khi có 15+ track và khi bảng chỉnh ở chế độ Nâng cao dài gấp ba (REQ-UI-13, REQ-UI-14).
5. Dựng được bằng CSS và SVG; không cần ảnh texture nặng, không cần phông thương mại (phải có phông OFL tương đương để tự host).
6. Đúng một màu nhấn; trang trí mang thông tin.

### 3.7 Khung bố cục chung (từ vòng 1, dùng cho vòng 2)
Ảnh 4 khung của ChatGPT cho bố cục ưng ý nhất; giữ lại làm **khung chung**, chỉ đổi phong cách:

- **Thanh trên:** biểu tượng + "DAW Visualizer"; ba thẻ **Preview / Editor / Settings**; bên phải: công tắc **Basic | Advanced**, nút "Open file", nút chính "Export video", nút đổi theme sáng/tối, "EN".
- **Cột trái hẹp:** danh sách preset (Paper đang chọn, Dark, Minimal, Neon, Calm).
- **Giữa:** sân khấu preview (khung video), dưới là thanh phát: lùi, phát, tới, thanh tua có sóng âm mờ, "1:35 / 2:34".
- **Cột phải:** bảng chỉnh (inspector).

**Cơ bản / Nâng cao: theo REQ-UI-13, gộp cả ba ý đã bàn:**

1. **Công tắc ở thanh trên** đổi cả giao diện giữa hai chế độ (REQ-UI-13 đã quy định).
2. **Ở thẻ Preview, Nâng cao mở rộng ngay tại chỗ:** cùng bố cục, inspector có thêm mục và thêm dòng (mỗi mục đánh số, gập/mở được, cuộn riêng). Ở Cơ bản, mỗi mục có nút "More options" để mở phần nâng cao của riêng mục đó mà không đổi cả giao diện (REQ-UI-13 "Mở từng bảng").
3. **Thẻ Editor** là chỗ của những thứ quá nhiều để nhét vào inspector: chỉnh bố cục widget trên khung (khung chọn, đường gióng), thuộc tính widget, timeline lớp (danh sách lớp, thanh theo thời gian, phase, precomp; D-69) và keyframe; làn track và làn hợp âm để sau. Ở Cơ bản, Editor chỉ còn kéo thả widget và chọn preset bố cục (đúng bảng phân bổ REQ-UI-13: "Widget và bố cục", "Hiệu ứng và storyboard").

**Settings** chứa theme, ngôn ngữ, chế độ mặc định, mặc định xuất; không cần sinh ảnh ở vòng 2.

Đây là đề xuất cho vòng 2; chốt khi chọn được phong cách.

### 3.8 Prompt vòng 2 (dùng kèm tệp đính kèm)

**Đính kèm mỗi lần:**
1. `UI-DIRECTION.md` (tài liệu này).
2. Ảnh bố cục 4 khung (`good_layout_including_preview_editor_and_settings.png`).
3. Ảnh khung preview tham chiếu (`usagin.jpg`).
4. Tuỳ phong cách, thêm **một** ảnh gợi cảm hứng: Verex cho C, Alphabet Storm cho F, ảnh Gemini Swiss sáng cho A.

**Dán:** khối chung vòng 2 rồi đến khối của một phong cách. Mỗi lần ra một **tờ 2×2**. Nếu chữ quá nhỏ, dùng prompt "từng khung" ở cuối mục để sinh riêng từng khung.

**Khối chung vòng 2:**
```text
Attached: (1) UI-DIRECTION.md, the product and design brief; (2) a 4-panel layout reference; (3) "usagin.jpg", the reference for what the video preview frame looks like; (4) optionally one mood image.

Use attachment (2) ONLY for layout and structure. Use the mood image ONLY for colour, type and atmosphere. Do NOT copy any text, logo, photo, illustration, headline or product from any attachment (no "Words Shape Weather", no birds, no cloak, no "One pull total form", no mountain photo, no "Usagin" logo, no "Precision Acoustic Laboratory"). No operating-system window buttons: this is a web app in a browser tab.

Make ONE image: a 2x2 sheet of four high-fidelity desktop screens of the web app "DAW Visualizer", each panel 16:10, flat front view, small text crisp and legible, consistent design system across all four panels, thin gutter between panels, small caption above each panel exactly as written below.

Shared layout of every screen:
- Top bar: small logo mark and wordmark "DAW Visualizer"; three tabs "PREVIEW", "EDITOR", "SETTINGS"; on the right a segmented switch "Basic | Advanced", a button "Open file", a primary button "Export video", a sun/moon theme toggle, "EN".
- Narrow left rail: "Presets" list: "Paper" (selected), "Dark", "Minimal", "Neon", "Calm".
- Centre: the video preview stage. The preview shows the "Paper" preset exactly like attachment (3): white background, large black title "Night Train", small artist line "Demo Artist", flat dark-grey bars for notes already played, light-grey bars for the few upcoming notes, one thin red vertical playhead, tiny grey counter "1271 / 1917 (66.30%)" at top right, chord "E7/G#" with "G#2 E3 D4 E4 G#4 B4" at bottom right, time "01 35 083" and "037 06 093" at bottom left, thin grey progress bar at the bottom. No piano keyboard, no glow, no grid inside the preview. The preview stays white in BOTH app themes because it is the video output, not part of the app theme.
- Under the stage: transport with previous, play, next buttons, a scrub line with a faint waveform, "1:35 / 2:34".
- Right column: inspector.

Panel 1, caption "PREVIEW · BASIC · LIGHT": light app theme. Inspector shows three short numbered sections: "01 Song" (Title and Artist text fields), "02 Look" (Note height, Opacity, Playhead colour swatch), "03 Tracks" (6 compact rows: Pad Chords, Sub Bass, Lead Melody, Arpeggiator, Bells, Drums; each with colour swatch, eye toggle, "S" solo toggle, note count). Each section header has a small "More options" link.

Panel 2, caption "PREVIEW · BASIC · DARK": identical content to panel 1 in the dark app theme.

Panel 3, caption "PREVIEW · ADVANCED · LIGHT": same layout; the switch shows Advanced; the inspector is expanded in place and scrolls: "01 Note style" with every slider paired with a numeric field (Opacity, Upcoming opacity, Played colour, Upcoming colour, Note height, Corner radius, Glow, Outline) and a segmented control "Glow: Even | Dynamic on hit"; "02 Playhead" (Position %, Width, Colour); "03 Range" (Pitch range "Fit | Custom" with "C2 – C6", Lookahead "3.0 s"); "04 Tracks" with a "Base brightness" dropdown per row. Advanced-only rows carry a tiny "ADV" tag.

Panel 4, caption "EDITOR · ADVANCED · DARK": the editor workspace. Centre: the same white preview frame with a selected widget (the title) showing a bounding box, resize handles and one dashed orange alignment guide. Left: "Layers" list (Title, Counter, Piano roll, Chord, Time, Progress bar) each with eye and lock icons. Right: "Properties" for the selected widget (X, Y, W, H, Font, Size, Colour, Align). Bottom: a timeline with a time ruler, one lane per track with small note blocks, a "Chords" lane with chord names, a playhead and a few keyframe diamonds.

Avoid: generic SaaS dashboard look, navy background with electric-blue accents, purple gradients, glassmorphism, neon glow, drop-shadowed rounded cards everywhere, emoji, stock illustrations, fake charts, lorem ipsum, labels in [BRACKETS], more than one accent colour, garbled or nonsense text, any instruction text from this prompt rendered as a caption.
```

**A. Bản in Thuỵ Sĩ** (đính kèm thêm ảnh Gemini Swiss sáng)
```text
Style: Swiss International Typographic Style.
Light theme: off-white paper #F4F3EF, black ink #111111, hairline rules #111111 at 1px.
Dark theme: near-black #121212, warm white text #EDEDE8, hairline rules #3A3A3A.
One accent in both themes: signal red #E5322D, only for the primary button, the active tab underline, the selected preset marker and the playhead.
Type: a neo-grotesk (like Neue Haas Grotesk or Inter Display) set large and tight for the wordmark and section numbers; small uppercase labels with wide letter-spacing; tabular numbers right-aligned.
Structure: strict grid, regions separated by 1px rules, no cards, no shadows, square corners. Section numbers 01, 02, 03 set in the margin.
```

**B. Sổ đo hiện trường / Risograph**
```text
Style: field-notes notebook meets risograph print.
Light theme: warm paper #ECE8DE with a very faint graph-paper grid, ink #1D1D1B.
Dark theme: blue-black paper #15171C with a faint lighter grid, text #E8E4DA.
One accent in both themes: fluorescent riso pink #FF48B0, only for active states, the primary button and the playhead.
Type: monospaced typewriter face (like IBM Plex Mono) for labels and values; one condensed sans for the wordmark and section titles.
Structure: inspector looks like a lab form: underlined fields, small square checkboxes, numbered rows. Hairline dividers, no shadows, no rounded cards.
```

**C. Obsidian và đồng** (đính kèm thêm ảnh Verex)
```text
Style: luxury technical, from the attached mood image's colour and type only.
Dark theme: near-black #0E0D0C with warm undertone, text #E9E4D8, brass #B8955A for hairlines, thin annotation lines, the active tab underline, the selected preset dot and the primary button outline.
Light theme: bone #F2EEE6, ink #1A1814, deeper brass #8C6A35 for the same roles.
Type: tall condensed uppercase display with wide tracking for the wordmark and section titles; small wide-tracked uppercase labels; values in a refined monospace.
Structure: thin brass vertical line in the left rail with a dot on the selected preset; fine leader lines are allowed only in the preview stage margins. No glow, no gradients, no glass.
```

**D. Phần cứng studio**
```text
Style: modern audio hardware, Dieter Rams influence.
Light theme: warm light-grey panels #E4E3DF on a body #D6D5D0, black text.
Dark theme: graphite panels #1E1F21 on a body #151617, text #E6E6E3.
One accent in both themes: signal orange #FF5A1F for the play button, active toggles, the primary button and the playhead.
Type: small monospaced labels printed above controls like silkscreen; module numbers M1, M2, M3 in panel corners; a clean grotesk for the wordmark.
Structure: sliders drawn as flat hardware faders with tick marks; toggles are small square buttons with a tiny LED dot; crisp 1px dividers; no skeuomorphic textures; at most a very subtle 1px inset.
```

**E. Phòng tối / bản in thử**
```text
Style: darkroom and print proof.
Dark theme: charcoal shell #1A1A1A, panels #232323, text #D8D8D4.
Light theme: lightbox white #F5F5F3, panels #EBEBE8, text #1C1C1C.
One accent: amber safelight #D9822B in dark, deeper amber #B5651D in light; only for the primary button, active states and the playhead.
The preview stage is presented as a print proof in both themes: thin crop marks at the corners of the white frame, small registration marks, a strip of grey swatches beside it, tiny monospace metadata along its margins ("1080 x 1080 · 30 fps · 00:01:35.083 · Paper").
Inspector is monochrome with hairline dividers and right-aligned tabular numbers. No glow, no shadowed cards.
```

**F. Tạp chí chữ** (đính kèm thêm ảnh Alphabet Storm)
```text
Style: bold typographic editorial, monochrome, using the mood image only for type and layout feel.
Light theme: pure white #FFFFFF, black text #0A0A0A.
Dark theme: black #0A0A0A, white text #F2F2F2.
No accent colour in the app chrome at all; the only colour on screen is the red playhead inside the preview.
Type: an extra-bold condensed grotesk for the wordmark and for one large section word per screen ("PREVIEW" or "EDITOR") set very large and tight in the top-left of the work area; small uppercase labels; tabular numbers.
Structure: asymmetric editorial layout, thin vertical rules between columns, primary button solid (black in light, white in dark), secondary buttons outlined.
```

**Từng khung** (khi tờ 2×2 có chữ quá nhỏ; dán thay cho phần "Make ONE image … Panel 4" của khối chung):
```text
Make ONE image of a single desktop screen, 16:10, 1440x900, flat front view. Render only this panel: [paste the panel description, e.g. Panel 3 "PREVIEW · ADVANCED · LIGHT"]. Keep all shared layout rules, the style block and the avoid list.
```

**Sửa lỗi lọt nội dung ảnh cũ** (gửi tiếp trong cùng cuộc trò chuyện):
```text
Regenerate panel [N] only. The preview stage must contain only the white "Paper" piano-roll frame described in the brief. Remove every element copied from the reference images (large headlines, birds, particles, photos, cloaks, logos). Keep everything else identical.
```

---

## 4. Nhật ký thử và hướng được chọn

| Ngày | Hướng | Công cụ | Ảnh / ghi chú | Đánh giá theo 3.6 |
| :--- | :--- | :--- | :--- | :--- |
| 2026-11-13 | (tham chiếu) Verex, Alphabet Storm | impeccable | Giọng chữ mạnh, một màu nhấn, kẻ mảnh | Nguồn cho hướng C và F |
| 2026-11-13 | (tham chiếu) Obsidian & Brass / Field-Notes | Gemini | Màu tốt, quá nhiều hộp và nhãn ngoặc, chữ méo | Lấy màu và dải thông tin dưới sân khấu |
| 2026-11-13 | Vòng 1: tờ 4 khung (Obsidian, AS sáng, đồng, đen trắng) | ChatGPT | **Bố cục tốt nhất**: ba thẻ Preview/Editor/Settings, cột preset trái, cột thông tin phải, thanh phát dưới. Theme tối đẹp. Bản sáng (AS) bị **lọt nội dung ảnh tham chiếu** (chữ "WORDS SHAPE WEATHER", chim) vào sân khấu. Preview vẽ kiểu tối có bàn phím, không đúng "Bản in". Có nút cửa sổ hệ điều hành dù là web app. | Đạt 1, 3 (tối), 6; trượt 2 (sáng hỏng). Lấy làm **khung bố cục chung** (3.7). |
| 2026-11-13 | Vòng 1: A. Bản in Thuỵ Sĩ, sáng | Gemini | Preview đúng tinh thần "Bản in", kẻ mảnh, đánh số mục, đỏ đúng chỗ. Chỉ một theme, không có phần Nâng cao. **Lọt chữ của prompt** thành chú thích ("The square preview like a printed plate…"), chữ méo ("Contiemparent"). | Đạt 1, 5, 6; chưa kiểm 2, 4. Giữ làm ảnh gợi cảm hứng cho hướng A. |
| 2026-11-13 | Vòng 2: A. Bản in Thuỵ Sĩ | Gemini | Gọn, đỏ đúng vai trò, số đi kèm thanh trượt. Nốt trong preview bị đơn giản hoá thành vài thanh dài (không giống "Bản in"). | Đạt 1, 2, 3, 6. Ứng viên cấu trúc. |
| 2026-11-13 | Vòng 2: B. Risograph | Gemini | Lưới giấy và hồng nổi bật. Ở theme tối **preview bị đảo thành nền tối** (sai quy tắc preview luôn trắng). Phông mono khó đọc ở bảng dài; chữ số lỗi nhiều. | Trượt 1 (tối), 3. Giữ **bảng màu hồng**, bỏ phông mono. |
| 2026-11-13 | Vòng 2: C. Obsidian và đồng | Gemini | Bản tối đẹp nhất, bản sáng màu xương ấm dễ chịu. Phông cao hẹp làm nhãn nhỏ hơi khó đọc. | Đạt 1, 2, 6. Giữ **bảng màu đồng** (sáng + tối). |
| 2026-11-13 | Vòng 2: D. Phần cứng studio | Gemini | Tên file ngay trên thanh trên, thẻ ở hàng riêng, tay nắm kéo thả ở dòng track, thanh tua có sóng âm và thời gian kiểu nhạc tô cam. Mật độ tốt nhất. | Đạt 1–6. **Ứng viên cấu trúc mạnh nhất.** |
| 2026-11-13 | Vòng 2: E. Phòng tối / bản in thử | Gemini | Dấu cắt, dải xám, chữ kỹ thuật dọc mép làm preview thành "bản in thử", rất hợp D-51. Chữ "lùi/tới" bị lọt thành nhãn nút. | Đạt 1, 2, 6. Giữ **cách đóng khung sân khấu** (làm nhẹ, bật/tắt được). |
| 2026-11-13 | Vòng 2: F. Tạp chí chữ | Gemini | Chữ "PREVIEW"/"EDITOR" khổng lồ tốn khoảng 20% bề rộng mà không mang thông tin; công tắc "Theme/Basic" gây nhầm. | Trượt 4. Không chọn. |
| 2026-11-13 | Vòng 2: thư viện 6 preset video | ChatGPT | Ý tưởng **duyệt preset bằng ảnh thu nhỏ** hay. Vẫn lọt nội dung ảnh tham chiếu (chim, núi), có nút cửa sổ hệ điều hành, và trộn lẫn theme app với preset video. | Giữ ý tưởng ảnh thu nhỏ cho cột Presets (mục 6). |
| 2026-12-01 | (tham chiếu) thư viện thế giới của impeccable, 239 ảnh | impeccable | So ba phương án: tinh chỉnh D + A + E, chỉ làm Thư viện, thiết kế lại cả hai. Chủ dự án chọn thiết kế lại cả hai cho 1.1 (D-82). Loại các thế giới mang hình thiết bị (đồng hồ VU, bàn phần cứng, drum machine) vì thành đồ hoá trang trên màn hình thao tác, và nhóm poster/pop-culture vì phá mật độ. | Ứng viên ở mục 8.2; ảnh thử sinh theo prompt ở mục 8.4. |
| 2026-12-01 | Vòng chọn hướng 1 (impeccable, lượt quay seed:ee1cf3d9033787e2) | impeccable | Lượt quay giao "Ấn bản khắc nhạc"; kèm Danh mục hãng đĩa, Bìa băng cassette, Ứng dụng tiêu dùng ấm, chuẩn thể loại; 4 hướng bị loại. Phác thảo HTML cho từng thẻ. | Chủ dự án quay lại. |
| 2026-12-01 | Vòng chọn hướng 2 (quay lại lần 1) | impeccable | Lượt quay giao "Chương trình hoà nhạc Thuỵ Sĩ"; kèm Đĩa test pressing nhãn trắng, Datamatics đen trắng; 5 hướng bị loại. | Chủ dự án nhờ Gemini nhận xét và giữ 3 bản vào chung kết: Thuỵ Sĩ, Datamatics, Bìa băng cassette. |
| 2026-12-01 | Chung kết | impeccable + Gemini | Ba bản sửa theo nhận xét: Thuỵ Sĩ thêm viền khung và tô đỏ phần đã phát; Datamatics dịu tương phản (#121212 / #E0E0E0), track gọn hơn, thêm một đỏ; Cassette có khay sân khấu và gáy cố định. | **Chọn Datamatics**, làm thêm bản nền trắng và các màn Chỉnh sửa, Thư viện, Cài đặt (mục 8.5). |

**Hướng web được chọn (2026-11-13):** cấu trúc **D + A + E** (D-53), chi tiết ở mục 5.3 và bảng màu ở mục 5.4. Ảnh tham chiếu: tờ 2×2 của vòng 2 hướng D và tờ 2×2 cam có dấu cắt quanh preview ở lượt thử kế tiếp (cùng ngày). Lưu ý: mọi ảnh là ảnh AI minh hoạ hướng nhìn, **không phải giao diện hiện có** và có lỗi do mô hình sinh (biểu tượng lặp, nhãn méo, số vô lý); khi làm thật theo tài liệu, không theo từng chi tiết ảnh. Khi chọn, ghi ở đây: hướng, ảnh tham chiếu, bảng token (màu sáng/tối, phông display/nhãn/số, bán kính, độ dày kẻ, khoảng cách), rồi thêm quyết định `D-xx` vào BRD.

---

## 5. Theme giao diện chỉ đổi màu (D-52)

### 5.1 Quyết định
Theme của **ứng dụng** (REQ-UI-10, theme cộng đồng ở 1.1) chỉ đổi **màu**, qua một bộ token cố định. Không đổi cỡ chữ, phông, khoảng cách, bo góc, bố cục hay từng component, và không nhận CSS tuỳ ý. Lý do:

- **An toàn:** CSS tuỳ ý ẩn hoặc giả được nút (che nút xuất thật, làm mờ cảnh báo), đi ngược NFR-SEC-05…07.
- **Tương phản:** mỗi theme được kiểm WCAG AA tự động trước khi áp.
- **Bền:** cập nhật giao diện không làm hỏng theme của người dùng; hướng dẫn và ảnh chụp tài liệu chỉ cần một bố cục.

**Phân biệt tên:** "Giao diện ứng dụng" (theme app, mục này) khác "Phong cách video" (preset `theme` của CUSTOMIZATION.md mục 6, ví dụ "Bản in"). Cột Presets ở thẻ Preview chỉ chứa phong cách video; theme app chọn ở Settings và nút sáng/tối trên thanh trên.

### 5.2 Bộ token (đề xuất, chốt khi làm)
Mỗi theme khai báo đủ token cho **cả sáng và tối**; thiếu token nào thì lấy của theme mặc định.

| Nhóm | Token |
| :--- | :--- |
| Nền và bề mặt | `bg`, `surface`, `surface-raised`, `line`, `line-control`, `line-strong` |
| Chữ | `text`, `text-muted`, `text-faint` |
| Nhấn | `accent`, `accent-text` (chữ trên nền nhấn), `focus`, `selection` |
| Trạng thái | `danger`, `warning`, `success` |
| Thanh phát và timeline | `scrub-played`, `scrub-rest`, `waveform`, `guide` (đường gióng ở Edit Mode, REQ-GRAPHICS-02; mặc định ở 5.4) |

Kiểm khi nạp theme: đúng schema (chỉ các token trên, giá trị là màu); `text`, `text-muted`, `text-faint` và `accent` đạt 4,5:1 trên cả `bg`, `surface`, `surface-raised`; `accent-text`/`accent` đạt 4,5:1; `line-control` đạt 3:1 trên cả ba nền; `guide` đạt 3:1 trên `#FFFFFF` và `#0C0E16` (quy tắc AA ở 5.4); `accent` khác đủ xa `danger` để nút xuất không bị đọc như cảnh báo. Không đạt thì từ chối kèm lý do, không áp một phần.

### 5.3 Cấu trúc giao diện: D + A + E (D-53, đã chốt 2026-11-13)
Vì theme chỉ đổi màu, 6 phong cách không phải 6 giao diện khác nhau mà là **một cấu trúc** (phông, khoảng cách, cách phân vùng, hình dạng điều khiển) **cộng nhiều bảng màu**. Cấu trúc đã chốt:

- **Cấu trúc:** lấy D (phần cứng studio) làm nền vì mật độ và trật tự tốt nhất, với cách kẻ mảnh, số mục 01–04 và số căn phải của A. Phông: một grotesk trung tính (Inter hoặc tương đương, OFL) cho chữ và nhãn; số dùng chữ số đều. Không dùng phông mono cho nhãn (B) và không dùng chữ khổng lồ (F).
- **Sân khấu:** cách đóng khung "bản in thử" của E (dấu cắt mảnh, thông số dọc mép), làm nhẹ và bật/tắt được.
- **Bảng màu dựng sẵn (theme app):** Studio cam (D, mặc định), Bản in đỏ (A), Đồng (C), Riso hồng (B). Mỗi bảng có sáng và tối (mục 5.4).

**Chi tiết cấu trúc (theo khung chung 3.7):**

| Vùng | Quy tắc |
| :--- | :--- |
| Thanh trên, hàng 1 | Biểu tượng + "DAW Visualizer", tên file đang mở; bên phải: `Basic | Advanced`, "Open file", nút chính "Export video" (màu nhấn), nút sáng/tối, ngôn ngữ |
| Thanh trên, hàng 2 | Thẻ **Preview / Editor / Settings**, thẻ đang mở gạch chân màu nhấn |
| Cột trái | "Video styles" (phong cách video, không gọi là theme): **chỉ chứa preset scene** (Paper, Mặc định…), mỗi mục có ảnh thu nhỏ do Render Core vẽ, cắt quanh vạch phát và phóng ~2 lần. Bộ kiểu nốt dựng sẵn (Neon, Soft, Flat, Outline) là chọn ở mục `02 Look`, không ở cột này |
| Sân khấu | Preview luôn trắng theo preset, kể cả theme tối. Khung "bản in thử" của E: dấu cắt ở góc, thông số kỹ thuật chạy dọc mép (kích thước, tỉ lệ, tên phong cách; không có thời gian, vì thời gian đã ở thanh phát), dải xám bên cạnh; mặc định bật, tắt được trong Settings |
| Thanh phát | Lùi / phát / tới (biểu tượng, không chữ), thanh tua có sóng âm mờ của file âm thanh nếu có, thời gian kiểu nhạc tô màu nhấn khi đang phát |
| Inspector | Preview: mục đánh số `01 Song`, `02 Tracks` (Look chỉ ở bảng Thuộc tính của Editor, D-57); "More options" ở đầu mục (REQ-UI-13). **Không thanh trượt (D-57):** mỗi thông số số là một dòng nhãn | ô ↺ | ô số kéo lên/xuống được (REQ-UI-15); ↺ luôn hiện, mờ và không bấm được khi đang là giá trị bộ dựng sẵn, sáng khi đã đổi (kiểu Premiere); ô ↺ và ô số ở cột cố định nên thẳng hàng, ô số sát mép phải cùng ô chọn (2026-12-02, chủ dự án chọn). Dòng Nâng cao **không có nhãn** `NC`/`ADV` ở chế độ nào |
| Dòng track | Tay nắm kéo đổi thứ tự, ô màu, mắt (ẩn/hiện), `S` (solo), số nốt căn phải; mắt, S và số nốt ở **cột bề rộng cố định**. Hàng đầu: "Hiện tất cả N track" bên trái, biểu tượng mắt/S đúng cột (chú thích khi rê, bật/tắt tất cả), tổng số nốt ở cột số nốt (D-57). Danh sách Lớp của Editor cùng kiểu: tay nắm 6 chấm mỗi dòng, hàng đầu có mắt và khoá tổng. **Không** có khoá ở Preview: khoá lớp ở danh sách Lớp của Editor, khoá track ở làn track trên timeline của Editor |
| Preview và Editor (D-57) | Hai cách bày bảng trên cùng dữ liệu (kiểu workspace Adobe). Preview: sân khấu sạch + inspector chỉnh nhanh. Editor: timeline lớp (kéo thả đổi thứ tự, kéo thanh theo thời gian, precomp; D-69), tay nắm, bắt dính, Timeline keyframe ở đáy (D-64); bảng Thuộc tính đi theo widget đang chọn; `Look` chỉ ở đây (chọn Piano Roll, đứng sau mục Vị trí; chưa chọn gì thì có nút "Chỉnh hình thức nốt") |
| Panel Editor (D-64, D-69) | Từ 1024 px: sân khấu và Thiết lập (cao hết màn hình) theo cột; **Timeline và keyframe** ở đáy dưới sân khấu. Không còn cột Lớp riêng (D-69): danh sách lớp là cột trái của Timeline, tầng 1 là **timeline lớp** (mỗi lớp một hàng, mỗi khoảng hiển thị một thanh, làn Phase ở trên cùng), tầng 2 là keyframe của một lớp (nhấp đúp thanh); breadcrumb ở thanh tiêu đề (Timeline chính › precomp › Keyframe · lớp). Timeline mở sẵn ở cả hai chế độ, kéo cao tới khi sân khấu còn 180 px. Thanh chia vô hình khi nghỉ, rê/focus/kéo hiện vạch `line-strong` 2 px; nhấp đúp về cỡ mặc định; phím mũi tên đổi cỡ. Panel thu gọn còn dải 36 px (Ctrl+Alt+B Thiết lập, Ctrl+J Timeline). Mục inspector gấp/mở bằng tiêu đề (mũi tên trước số mục). Timeline: cột cây (đồng hồ, tên, giá trị tại vạch phát, ◀ ◆ ▶) dính trái, thước dính trên; keyframe là hình thoi viền `text-muted`, đang chọn tô `accent` (vai trò "đang chọn"), hình dạng theo cách đi tiếp (thoi đều, vuông giữ, tròn cong mượt); vạch phát màu `text`; không phát sáng. Animation Inspector là mục 01 của Thiết lập khi có keyframe/hàng đang chọn; đồ thị đường cong không dùng màu nhấn |
| Phân vùng | Kẻ mảnh 1 px (`line`), không thẻ có bóng; bo góc nhỏ đồng nhất cho ô nhập và nút |
| Chữ | Một grotesk trung tính tự host cho mọi chữ; chữ số đều (tabular); nhãn mục cỡ lớn hơn chữ thường một bậc, không dùng chữ khổng lồ |

### 5.4 Bảng màu dựng sẵn (đã kiểm AA, v0.5)
Nền, bề mặt, kẻ và chữ **dùng chung** cho mọi bảng; mỗi bảng chỉ đổi nhóm nhấn. Giá trị dưới đây **đã kiểm AA** (v0.5; quy tắc và số đo ở cuối mục này); T-48 vẫn chạy kiểm tự động (5.2) khi dựng token.

| Token | Sáng | Tối |
| :--- | :--- | :--- |
| `bg` | `#EDECE8` | `#151617` |
| `surface` | `#F6F5F2` | `#1E1F21` |
| `surface-raised` | `#FFFFFF` | `#26282B` |
| `line` | `#D6D4CE` | `#33363A` |
| `line-control` | `#878580` | `#707378` |
| `line-strong` | `#1C1C1A` | `#E6E6E3` |
| `text` | `#1C1C1A` | `#E6E6E3` |
| `text-muted` | `#5E5C57` | `#A3A3A0` |
| `text-faint` | `#6C6963` | `#8E9091` |

| Bảng màu | `accent` sáng (`accent-text` trắng) | `accent` tối (`accent-text` = `bg` tối) |
| :--- | :--- | :--- |
| Studio cam (mặc định) | `#BE3D04` | `#FF6A2B` |
| Bản in đỏ | `#C8261E` | `#FF5A4F` |
| Đồng | `#85642E` | `#C9A467` |
| Riso hồng | `#BE2C7B` | `#FF5CB8` |

`danger` phải khác rõ `accent`: với bảng đỏ, `danger` dùng đỏ thẫm hơn kèm biểu tượng cảnh báo, để nút xuất không bị đọc như lỗi.

| Token | Sáng và tối | Ghi chú |
| :--- | :--- | :--- |
| `danger` | `#951A12` / `#FF8A80` | Thẫm hơn đỏ Bản in rõ rệt ở theme sáng (1,54:1 giữa hai màu); luôn kèm biểu tượng lỗi. |
| `warning` | `#8A5A00` / `#E8B44A` | Gần tông Đồng, nên luôn kèm biểu tượng cảnh báo; không dùng màu một mình để báo. |
| `success` | `#2E6B34` / `#7FC48A` | |
| `selection` | `#D3CFC6` / `#3B3F45` | Nền chữ được chọn, trung tính cho mọi bảng màu; `text` trên nó 10,98:1 / 8,47:1. |
| `focus` | = `accent` | Vòng focus 2 px. |
| `scrub-played`, `scrub-rest` | = `text`, = `line-control` | Thanh tua và mọi thanh trượt: phần đã chọn đậm như chữ, phần còn lại như viền điều khiển. Màu nhấn để dành cho trạng thái bật. |
| `waveform` | = `text-faint` | |
| `guide` | `#008C9E` (cả hai theme) | Xanh mòng két, khác tông cả bốn màu nhấn (cam, đỏ, đồng, hồng) và `danger`. Đường gióng vẽ trên khung video chứ không trên nền app, nên dùng một giá trị cho cả hai theme. Thay `#FF5500` cũ vì cam trùng tông Studio cam (REQ-GRAPHICS-02 đã sửa). |

#### Quy tắc tương phản (AA)
Ba quy tắc dưới đây sinh ra từ lần kiểm v0.5: giá trị khởi đầu v0.4 trượt ở đúng ba chỗ này. Mọi bảng màu, kể cả theme cộng đồng ở 1.1, phải giữ chúng; bộ kiểm khi nạp theme (5.2) từ chối theme vi phạm.

1. **Chữ phụ vẫn là chữ.** `text-faint` dùng cho chữ, nên đạt **4,5:1** trên `bg`, `surface` và `surface-raised` như mọi chữ khác. Muốn chi tiết nhạt hơn mức đó thì đó không còn là chữ (đường kẻ, dấu cắt, vạch chia), dùng token kẻ. Giá trị v0.4 (`#8D8A84` / `#6E6F70`) chỉ đạt 2,91:1 / 3,6:1.
2. **Điều khiển nhìn thấy được viền.** Viền ô nhập, ô chọn, ô đánh dấu, rãnh thanh trượt và nút phụ dùng `line-control`, đạt **3:1** trên cả ba nền (WCAG 1.4.11). `line` chỉ để phân vùng (1,25:1 / 1,49:1), không bao giờ là dấu hiệu duy nhất nhận ra một điều khiển.
3. **Màu nhấn đứng được trên mọi nền.** `accent` đạt **4,5:1** trên `bg`, `surface` và `surface-raised` (để làm chữ: thời gian kiểu nhạc, thẻ đang mở, liên kết), và `accent-text` đạt 4,5:1 trên `accent` (chữ nút chính). Ở v0.4, Studio cam, Đồng, Riso hồng sáng trượt trên `bg` (4,38 / 4,2 / 4,42:1).

Cách chỉnh: giữ nguyên tông và độ rực (OKLCH H, C), chỉ dịch độ sáng L tới mức đạt ngưỡng cộng một chút dư, để bảng màu không đổi tính cách.

**Trạng thái tô nhạt** (màu phủ có độ đục lên nền) cũng phải đạt các ngưỡng trên, đo sau khi trộn với từng nền `bg`, `surface`, `surface-raised`. Chỉ dùng các kiểu đã kiểm: `accent/15`, `accent/10`, `danger/10`, `warning/10` (`STATE_RULES` trong `apps/web/src/lib/theme.ts`). **Không** làm nhạt nút nhấn khi hover (`accent/90`): chữ trắng trên Đồng sáng chỉ còn 4,39:1; hover dùng vòng `line-strong` cách nút 2 px.

Số đo sau chỉnh (tỉ lệ thấp nhất trên `bg`/`surface`/`surface-raised`):

| Token | Sáng | Tối |
| :--- | :--- | :--- |
| `text` | 14,44:1 | 11,82:1 |
| `text-muted` | 5,65:1 | 5,84:1 |
| `text-faint` | 4,63:1 | 4,61:1 |
| `line-control` | 3,12:1 | 3,11:1 |
| `accent` Studio cam | 4,6:1 (chữ trắng trên nhấn 5,44:1) | 5,17:1 (`bg` trên nhấn 6,34:1) |
| `accent` Bản in đỏ | 4,73:1 (5,6:1) | 4,81:1 (5,89:1) |
| `accent` Đồng | 4,6:1 (5,44:1) | 6,33:1 (7,76:1) |
| `accent` Riso hồng | 4,63:1 (5,47:1) | 5,26:1 (6,45:1) |
| `danger` | 7,3:1 | 6,47:1 |
| `warning` | 5,01:1 | 7,78:1 |
| `success` | 5,43:1 | 7,15:1 |
| `guide` trên khung video | 4,0:1 trên `#FFFFFF` ("Bản in") | 4,81:1 trên `#0C0E16` (nền khung tối mặc định) |

## 6. Việc tiếp theo đề xuất

1. **Vòng 3: các màn chưa có ảnh**, sinh bằng cấu trúc đã chọn: trạng thái rỗng (chưa mở file), hộp chọn Cơ bản/Nâng cao lần đầu (REQ-UI-13), cảnh báo khi nạp và hỏi file `.mid` thiếu (REQ-UI-07, 08), ô tempo khi file thiếu tempo (REQ-UI-06), hộp xuất video và tiến trình xuất (REQ-EXPORT-00), Settings → Giao diện (chọn bảng màu, xem trước tương phản).
2. **Cột Presets có ảnh thu nhỏ:** mỗi phong cách video hiện một khung nhỏ do chính Render Core vẽ từ dự án đang mở (ý từ bảng preset của ChatGPT), không dùng ảnh minh hoạ.
3. **Đặt tên trong giao diện:** thống nhất "Played / Upcoming" (đã phát / sắp tới) cho màu nốt; khoá (lock) chỉ có ở Editor (lớp ở danh sách Lớp, track ở làn timeline), không có ở dòng track của Preview; không thanh trượt, mọi thông số là ô số kéo được (REQ-UI-15, D-57).
4. **Dựng token trước khi dựng màn:** chuyển `apps/web/src/index.css` sang bộ token 5.2, làm theme sáng/tối mặc định, rồi mới dựng lại bố cục theo 5.3 (T-70).

## 7. Nguyên tắc sản phẩm: trình dựng thật, mặc định đơn giản (D-54)
Mục tiêu: người dùng làm được **mọi thứ một trình dựng video/motion graphics thật làm được** với các lớp đồ hoạ của mình (xoay, biến đổi, keyframe, biểu thức, timeline), **nhưng** điểm khác biệt là mặc định cực đơn giản:

- **Preset mẫu đơn giản:** mở file là có video đẹp ngay ("Bản in" là mặc định); đổi phong cách bằng một lần bấm.
- **Kéo thả dễ:** thêm widget bằng kéo từ thư viện vào khung; kéo, co giãn, xoay trực tiếp trên khung với bắt dính; mọi thao tác hoàn tác được.
- **Độ sâu theo nhu cầu:** Cơ bản chỉ hiện thứ cần cho preset và kéo thả; Nâng cao và thẻ Editor mở toàn bộ quyền chỉnh (REQ-UI-13).

Hệ quả đã ghi vào yêu cầu:
- **Xoay tự do mọi widget từ bản 1.0** (REQ-GRAPHICS-03 sửa; thay D-15). Xoay 3D X/Y/Z và camera vẫn ở 1.1 (REQ-GRAPHICS-15).
- **Spectrum đổi hướng cột** lên/xuống/trái/phải/đối xứng ngay bên trong widget (REQ-WIDGET-07), cộng với xoay widget cho mọi góc.
- "Ngoài phạm vi: biên tập video đa tầng" được làm rõ là **cắt ghép cảnh quay/clip video**; lớp đồ hoạ, keyframe, timeline hiệu ứng thì trong phạm vi.

## 8. Thiết kế lại cho 1.1 (D-82)

### 8.1 Quyết định và phạm vi
Ở bản 1.1, toàn bộ giao diện web (Preview, Editor, Settings, các hộp thoại) và màn hình **Thư viện** (T-25) được thiết kế lại trong **một** thế giới thị giác mới (D-82, task T-160). Cấu trúc D + A + E (mục 5.3, D-53) và bảng màu dựng sẵn (mục 5.4) chỉ còn áp dụng cho 1.0. **Đến khi hướng mới được chốt và `apps/web/DESIGN.md` được viết lại, hệ hiện hành vẫn là chuẩn** cho mọi sửa đổi giao diện.

Giữ nguyên (không thuộc phần thiết kế lại):
- Khung video "Bản in" và quy tắc hai thế giới (mục 1, D-51): token app không bao giờ vào khung video; ảnh xem trước của preset trong Thư viện cũng là thế giới video.
- Theme chỉ đổi màu qua bộ token cố định (mục 5, D-52). Bộ token được định nghĩa lại **một lần** trong T-160; bảng màu người dùng đã lưu phải được ánh xạ sang bảng mới, không làm hỏng tuỳ chọn cũ. Theme cộng đồng (1.1) chỉ mở sau khi bộ token mới ổn định.
- Nguyên tắc D-54 (mục 7), Cơ bản/Nâng cao (D-48), ô số cho mọi điều khiển kéo (D-49, D-57), hướng dẫn thay chữ trên giao diện (D-59).
- AA cho mọi theme (quy tắc ở mục 5.4), i18n en/vi và chịu chuỗi tiếng Việt dài, phông có giấy phép OFL tự host (CSP `font-src 'self'`), không thêm phụ thuộc vào `packages/*`.
- Mật độ: chịu 15+ track và inspector Nâng cao dài gấp ba (tiêu chí 4 ở mục 3.6).

### 8.2 Ứng viên cho vòng chọn hướng
Lấy từ thư viện thế giới của impeccable (https://impeccable.style/worlds/); mã ở cột đầu là `catalogId` dùng khi chạy vòng chọn hướng. Ảnh chỉ là cảm hứng và tham chiếu comp, không chép chi tiết.

| `catalogId` | Thế giới | Vì sao hợp | Rủi ro |
| :--- | :--- | :--- | :--- |
| `brand-identity-canon-saville-catalog-sleeve` | Danh mục hãng đĩa, nền tối | Mọi phong cách, lớp, track và preset có số danh mục; đồ hoạ tín hiệu là trang trí duy nhất; hợp cả Editor lẫn Thư viện | Chữ in hoa giãn cách khó đọc ở 12 px và với tiếng Việt |
| `design-canon-swiss-grid-poster-wall` | Chương trình nhà hoà nhạc Thuỵ Sĩ, nền sáng | Một màu nhấn, thang chữ mạnh tay, hàng danh sách số căn phải | Gần thế giới cũ (hướng A), ít đổi mới |
| `notation-diagram-systems-labanotation` | Giao diện như một bản tổng phổ, đơn sắc | Panel phát, mục chọn, dàn ý bài kẻ mảnh, gần Timeline + Inspector | Lạnh với beatmaker 20–28 tuổi |
| `vernacular-ephemera-cassette-j-card` | Bìa băng cassette, kẻ dòng, mực một màu | Danh sách track như tracklist; đóng góp cộng đồng như "nộp băng" | Chữ viết tay phải đổi sang grotesk mới chịu được mật độ |

Tham chiếu **bố cục** cho màn hình Thư viện (dùng với bất kỳ hướng nào, chỉ lấy cấu trúc): `operate-a-cutting-bench-select-rail` (dải xem trước, thẻ lọc kèm số đếm), `vernacular-ephemera-socialist-kiosk-print` (hàng lọc theo loại, cấu trúc thẻ), `pop-culture-shelf-doujin-event-catalog` (lưới dày có mã, tìm kiếm, hộp đã cài), `rw-centre-rail-reference-setting` (menu trái đánh số, hộp "đang dùng trong dự án"), `variable-font-specimen` (màn chi tiết thử trước khi cài).

Loại khỏi danh sách: các thế giới mang hình thiết bị âm thanh (đồng hồ VU, bàn phần cứng, drum machine) vì trên màn hình thao tác chúng thành đồ hoá trang của dụng cụ; nhóm poster và pop-culture vì phá mật độ của chế độ Nâng cao.

### 8.3 Các bước (T-160)
1. **Chọn hướng:** chụp giao diện hiện tại (sáng/tối, Cơ bản/Nâng cao) làm bằng chứng; chạy vòng chọn hướng của impeccable với các ứng viên 8.2; comp cho hai bề mặt: Preview có dự án đã nạp và Thư viện. Chủ dự án chốt; ghi hướng, ảnh comp và bảng token vào đây và vào D-82.
2. **Token và phông:** bộ token mới theo cơ chế mục 5.2 (kiểm AA tự động như T-48), ánh xạ bảng màu cũ, phông OFL tự host.
3. **Khung:** thanh trên, thẻ, sân khấu và cách đóng khung bản in thử, thanh phát.
4. **Từng panel:** inspector Preview, Editor (Lớp, Timeline, Đồ thị, Thiết lập), Settings, các hộp thoại (Xuất, Chữ, PSD, chia sẻ preset…).
5. **Thư viện** (T-25) trong thế giới mới; dữ liệu từ `index.json` (T-16).
6. **Hoàn thiện:** viết lại `apps/web/DESIGN.md` (và `.impeccable/design.json`), sửa hướng dẫn vi + en (D-59), `npm run a11y` 0 vi phạm, test thành phần xanh.

Mỗi bước một hoặc vài PR nhỏ vào `main`, không xếp chồng.

### 8.4 Prompt sinh ảnh thử
Dùng cấu trúc mục 3.8: khối nội dung chung (thanh trên, khung "Bản in" 16:9 có dấu cắt, thanh phát, inspector `01 Song` / `02 Look` / `03 Tracks`), một khối **NEW VISUAL WORLD** cho mỗi ứng viên 8.2, và khối tránh (thêm: không đồ hoá trang thiết bị, không chữ mono giãn cách cho nhãn). Màn Thư viện sinh tiếp trong cùng cuộc trò chuyện để giữ hệ: menu trái đánh số có số đếm, lọc "All / Installed / Updates" và theo tỉ lệ khung, lưới thẻ preset (mã danh mục, tên, tác giả, giấy phép, cỡ, nút cài), một thẻ sai băm, panel chi tiết có băm SHA-256 đã kiểm. Ghi kết quả vào mục 4.

### 8.5 Hướng đã chọn: Datamatics (chốt 2026-12-01)
Nguồn: thế giới `ikeda-datamatics` của thư viện impeccable (nghệ thuật dữ liệu đen trắng), chuyển thành một bàn dựng làm việc được. Thế giới chỉ góp bốn thứ: chữ, màu, mật độ và **một nét riêng**; bố cục, điều hướng và điều khiển vẫn là điều khiển web quen thuộc (chế độ Operate). Hợp đồng hướng đi đầy đủ (THESIS, OWN-WORLD, STORY, FIRST VIEWPORT, FORM, FINISH) nằm ở `apps/web/.impeccable/surfaces/src-app-tsx.md`.

**Nét riêng: mã vạch nốt.** Hoạt động nốt của dự án vẽ thành vạch dọc 1 px với mật độ theo nốt: dưới mỗi dòng track, trong làn Nhạc của timeline, trên thanh tua (kèm đường sin mảnh) và làm "dấu vân tay" của preset trong Thư viện. Phần đã phát (bên trái vạch phát) dùng màu nhấn. Chọn một track hay một làn thì mã vạch và số của nó nổi lên, phần còn lại lùi thành vạch mờ.

**Token** (bảng dưới là bản nháp khi chọn hướng; giá trị đã dựng ở T-160 (b), 2026-12-02, nằm ở `apps/web/src/index.css` và `apps/web/DESIGN.md` mục Colors, kiểm AA tự động bằng `lib/theme.test.ts`. Thêm token `tray` cho khay sân khấu; kẻ phân vùng và viền điều khiển là mực trộn sẵn với nền (`line` `#505050` / `#BBBBB9`, `line-control` `#8E8E8E` / `#6D6D6C`); `surface-raised` `#1C1C1C` / `#FAFAF9` cho ô nhập, menu và hover; "Bản in đỏ" đã lưu ở 1.0 đổi thành Đỏ tín hiệu):

| Vai trò | Tối | Sáng |
| :--- | :--- | :--- |
| Nền ứng dụng (một lớp, không panel riêng) | `#121212` | `#F2F2F0` |
| Mực (chữ chính, kẻ, mã vạch) | `#E0E0E0` | `#141414` |
| Chữ phụ | `#9A9A9A` | `#5E5E5E` |
| Kẻ phân vùng | mực, độ đục 30 % | mực, độ đục 25 % |
| Khay sân khấu | nền | `#E4E4E1`, khung video viền mực 1 px |
| Màu nhấn (một duy nhất, Đỏ tín hiệu) | `#FF3B30` | `#CE261C` (đã chỉnh từ `#D92B21` để đạt AA, mục 8.7) |
| Nguy hiểm (kèm biểu tượng) | `#FF8A80` | `#951A12` |
| Đường gióng trên khung video | `#008C9E` (giữ nguyên) | `#008C9E` |

Quy tắc: một phông mono tự host (JetBrains Mono, OFL; phông khác phải đo được với chuỗi tiếng Việt dài), 12 px, tiêu đề mục in hoa đậm giãn 0.08em, số đều căn phải; không hộp, không bóng, không gradient, bo 0–2 px; chọn bằng đảo nền (nền mực, chữ màu nền); nút "Xuất video" nền mực đặc; màu nhấn chỉ cho thẻ đang mở, vạch chọn 4 px, keyframe đang chọn, vạch phát và phần đã phát; đổi trạng thái tức thì hoặc 2 khung ≤ 90 ms. Khung video vẫn theo preset (D-51), là vùng sáng nhất màn hình. Bộ màu nhấn D-52 giữ cơ chế: Đỏ tín hiệu (mặc định), Cam studio, Đồng, Hồng riso.

**Ảnh phác thảo** (ảnh HTML dựng nhanh để chọn hướng, không phải giao diện đã dựng; thanh phát đã hoàn thiện cho cả hai nền, mục 8.7; ảnh nền trắng còn dùng đỏ cũ `#D92B21`):

| Màn | Tối | Sáng |
| :--- | :--- | :--- |
| Xem trước | `docs/design/images/datamatics/preview-dark.webp` | `docs/design/images/datamatics/preview-light.webp` |
| Chỉnh sửa, Timeline và keyframe | `docs/design/images/datamatics/editor-dark.webp` | `docs/design/images/datamatics/editor-light.webp` |
| Thư viện | `docs/design/images/datamatics/library-dark.webp` | `docs/design/images/datamatics/library-light.webp` |
| Cài đặt | `docs/design/images/datamatics/settings-dark.webp` | `docs/design/images/datamatics/settings-light.webp` |
| Khởi đầu (chưa có dự án + hộp "Bạn muốn bắt đầu thế nào?") | `docs/design/images/datamatics/start-dark.webp` | `docs/design/images/datamatics/start-light.webp` |

**Chỗ đặt Thư viện:** thẻ thứ tư "Thư viện" cạnh Xem trước, Chỉnh sửa, Cài đặt; xem trước chạy trên dự án đang mở; cột Phong cách video ở Xem trước có lối "Xem thêm trong Thư viện →".

**Bốn việc còn mở khi chốt hướng** đã được đo và quyết định ở mục 8.7.

### 8.6 Giao diện 1.0 (D-83)
Không có công tắc giao diện cũ trong ứng dụng. Bản 1.0 được gắn tag và dựng cố định ở `/app/1.0/` (T-161): dùng tên cơ sở dữ liệu phiên riêng, chuyển dự án giữa hai bản bằng Project Pack; Cài đặt › Giao diện ứng dụng có liên kết "Mở DAW Visualizer 1.0 (giao diện cũ)". Lý do: công tắc trong ứng dụng phải biến phông, bo góc và mật độ thành token (trái D-52), chỉ ra lớp áo 1.0 trên bố cục mới và bắt kiểm đôi mọi thay đổi giao diện về sau.

### 8.7 Bốn việc còn mở: kết quả đo và quyết định (2026-12-01)

**1. Phông mono và cỡ chữ (D-84).** Đo trên 1.433 nhãn tiếng Việt thật (chuỗi ≤ 40 ký tự trong `locales/vi.json`, nhóm `web.*`), so với Inter 12 px của bản 1.0. Chỉ **JetBrains Mono** và **IBM Plex Mono** có bộ glyph tiếng Việt trong gói `@fontsource`; Red Hat Mono, Sometype Mono, Fira Mono, Martian Mono thiếu nên bị loại (chữ có dấu rơi về phông dự phòng). Hai phông còn lại cùng bề rộng ký tự 0,6 em, nên chọn **JetBrains Mono** (OFL, tự host qua `@fontsource/jetbrains-mono` như Inter ở `apps/web`).

| Cấu hình | Nhãn p50 | p95 | dài nhất | nhãn > 160 px | nhãn > 240 px |
| :--- | ---: | ---: | ---: | ---: | ---: |
| Inter 12 px (1.0) | 72 | 159 | 233 | 69 | 0 |
| Mono 12 px | 86 | 194 | 288 | 154 | 17 |
| Mono 11 px | 79 | 178 | 264 | 113 | 7 |
| **Mono 11 px, giãn chữ −0,02 em** | 77 | 172 | 255 | 98 | 6 |
| Mono 10,5 px | 76 | 170 | 252 | 98 | 3 |

Quyết định: nhãn, nút, tiêu đề dòng dùng **11 px, giãn chữ −0,02 em** (rộng hơn Inter 12 px khoảng 8 % ở p95); giá trị số (ngắn) và tiêu đề mục dùng 12 px. Cột nhãn của inspector rộng tối thiểu 144 px; nhãn dài hơn 160 px (khoảng 7 % số nhãn, hầu hết là câu giải thích, không phải nhãn ô) được cho xuống hai dòng theo thiết kế chứ không cắt. Cột 240 px của rail trái chứa được nhãn tới 36 ký tự trên một dòng. Số đo bề rộng là suy ra từ bề rộng ký tự cố định, chưa phải đo trên giao diện đã dựng: **phải kiểm lại bằng ảnh chụp ở T-160 (c)**, nhất là ô số có đơn vị và hàng track.

**2. Vẽ mã vạch (hiệu năng).** Thử trong Chromium (máy phát triển, GPU thật): gom nốt vào ô theo từng cột điểm ảnh một lần cho mỗi (dự án, bề rộng), rồi vẽ canvas 2D bằng một `Path2D` các hình chữ nhật 1 px.

| Dự án | Gom nốt | Vẽ mọi track | Phần đã phát mỗi khung |
| :--- | ---: | ---: | ---: |
| 4.342 nốt, 15 track | 0,6 ms | 1,1 ms | 0,002 ms |
| 50.000 nốt, 16 track | 1,4 ms | 1,3 ms | 0,001 ms |
| 500.000 nốt, 32 track | 7,9 ms | 2,5 ms | 0,001 ms |

Quyết định: **canvas 2D**, không dùng SVG hay DOM. Mã vạch tĩnh được gom và vẽ một lần khi mở dự án, đổi bề rộng hoặc đổi track hiện (có tính tới hàng ẩn); mỗi khung phát chỉ tô phần đã phát bằng một hình cắt (clip) lên lớp phủ, nên không thêm chi phí đáng kể. Mã vạch là hình trang trí có thông tin: đặt `aria-hidden`, số nốt vẫn có ở dạng chữ. Với `prefers-reduced-motion`, phần đã phát cập nhật nhưng không có chuyển động phụ. Số đo trên máy một, chưa đo máy yếu (T-27).

**3. Tương phản AA của bốn bảng màu nhấn.** Tính theo công thức WCAG 2.x. Chữ và điều khiển cần 4,5:1 trên nền; đồ hoạ không phải chữ (vạch chọn, mã vạch đã phát, keyframe) cần 3:1.

| Bảng màu | Tối (nền `#121212`) | Sáng (nền `#F2F2F0`) | Sáng trên khay `#E4E4E1` |
| :--- | :--- | :--- | :--- |
| Đỏ tín hiệu | `#FF3B30` 5,28 | `#CE261C` 4,78 (bản nháp `#D92B21` chỉ 4,34 nên **đã đổi**) | 4,21 |
| Cam studio | `#FF6A2B` 6,56 | `#BE3D04` 4,86 | 4,27 |
| Đồng | `#C9A467` 8,02 | `#85642E` 4,85 | 4,27 |
| Hồng riso | `#FF5CB8` 6,67 | `#BE2C7B` 4,88 | 4,30 |

Các cặp còn lại đều đạt: mực `#E0E0E0` 14,19 và chữ phụ `#9A9A9A` 6,66 trên nền tối; mực `#141414` 16,44, chữ phụ `#5E5E5E` 5,78 (5,09 trên khay) trên nền sáng; nguy hiểm `#FF8A80` 8,21 (tối) và `#951A12` 7,70 (sáng); viền ô nhập 60 % mực 5,43 (tối) và 4,49 (sáng, đạt 3:1 cho điều khiển); đường gióng `#008C9E` 4,00 trên trắng và 4,68 trên nền tối. Màu nhấn không đặt chữ trên khay (khay chỉ chứa khung video và lớp phủ), nên mức 4,21–4,30 trên khay chỉ cần đạt 3:1 cho vạch phát, đường viền và tay nắm. Đỏ tín hiệu và nguy hiểm vẫn phải phân biệt bằng biểu tượng cảnh báo (quy tắc Danger-Is-Not-Accent). T-160 (b) chạy lại phép kiểm bằng bộ kiểm tự động của T-48 trên token thật.

**4. Thanh phát nền trắng.** Đã vẽ đủ cho cả hai nền (ảnh `preview-light.webp`, `preview-dark.webp`): năm nút 32 px viền 1 px (về đầu, lùi một ô nhịp, phát, tiến một ô nhịp, lặp), nút Phát là nút duy nhất tô đặc (nền mực, biểu tượng màu nền), nút Lặp khi bật đảo nền và có chấm nhấn 4 px; vị trí nhạc `036.2.1` 24 px đậm và `1:35 / 2:34` 12 px; thanh tua mã vạch cao 56 px có đường sin mảnh chỉ khi đã nạp âm thanh (biên độ theo đỉnh của sóng âm, dời theo offset âm thanh; chưa có âm thanh thì không vẽ, D-86), đầu phát 2 px có mũi tên nhỏ, phần đã phát tô nhấn, nhãn đoạn bài có vạch 1 px. Viền nút dùng 60 % mực để đạt 3:1; vòng focus 2 px màu nhấn.

### 8.8 Màn khởi đầu (chưa có dự án)
Vùng thả tệp 740×370 viền nét đứt 1 px, dấu cắt ở bốn góc, hàng thông số phía trên (`Chưa có dự án` · các đuôi tệp hỗ trợ); nét riêng là **dải mã vạch rỗng** mờ 15 % ở đáy vùng thả (nhãn "chưa có nốt"), sẽ đầy lên khi mở dự án. Thẻ, công tắc Cơ bản/Nâng cao và "Xuất video" vẫn hiện nhưng mờ (Xuất video chỉ viền, độ đục 40 %). Hộp "Bạn muốn bắt đầu thế nào?": viền mực 1 px, không bóng, lớp phủ 60 % màu nền, nút "Tôi mới làm quen" có vòng focus 2 px màu nhấn, nút "Tôi biết phần mềm dựng video" nền mực đặc. Ảnh: `start-dark.webp`, `start-light.webp` (đỏ nền sáng đã là `#CE261C`).


### 8.9 Không gian Dựng và timeline lồng cấp (D-86, 2026-12-08)

Đã duyệt bằng demo tương tác (cùng thế giới Datamatics: góc vuông, một màu nhấn, chọn bằng đảo nền hoặc vạch 4 px).

- **Đầu timeline, ở mọi cấp:** thước hai dòng (ô.phách đậm ở trên, thời gian mờ ở dưới) → Phase → Nhạc. Ba hàng dính, không cuộn theo danh sách lớp.
- **Hàng Cảnh:** các lớp precomp nối tiếp không chồng nhau ở cấp đang xem vẽ chung một hàng; mỗi thanh mang tên cảnh, tên preset và nút › ở mép phải; cảnh đang chọn có vạch nhấn 4 px ở đáy, không đóng khung. Nút **Tách hàng/Gộp hàng** ở cột tên; bấm chữ **Cảnh** chọn mọi cảnh. Cảnh chồng ngắn ở chỗ chuyển cảnh (dưới nửa thanh ngắn hơn) vẫn vào hàng: hai cảnh chồng nhau xen kẽ nửa trên / nửa dưới, hàng cao 40 px. Precomp chồng dài hơn hoặc nằm trong cảnh khác giữ hàng riêng. Thả ô phong cách vào chỗ trống của Timeline, dải Cảnh hoặc thanh tua mở hộp thoại **Đặt vào đoạn bài** (D-87): chọn phase có sẵn hoặc Phase mới (tên, Từ/Đến theo ô nhịp hoặc thời gian), xác nhận thêm phase + cảnh mang phong cách đó trong một bước hoàn tác. Gộp hàng = xem theo thời gian; Tách hàng = xem thứ tự chồng thật: hàng cảnh ở đúng chỗ giữa các lớp (không gom lên trên), có số thứ tự theo thời gian (11 px `text-faint`) trước tên và vạch `line-strong` 1 px ở mép trái.
- **Vào precomp:** nhấp đúp hoặc ›; thanh đường dẫn; timeline phóng theo khoảng của precomp, chừa ~20 % mỗi bên, phần ngoài phủ mờ. Vẫn thấy hàng Cảnh với cảnh trước và sau (mờ).
- **Đích áp preset:** khối "Áp cho" ở đầu cột Phong cách ghi tên cảnh đang chọn kèm khoảng thời gian, hoặc "Cả bài (n cảnh)"; nút "Áp cho cả bài" để bỏ chọn. Rê/tiêu điểm lên ô = sân khấu vẽ thử, có nhãn "Xem thử · chưa áp" và khung nét đứt 1 px. Ô preset đang dùng cho cảnh chọn: đảo nền dòng tên.
- **Kéo thả:** đang kéo ô preset thì thanh cảnh dưới con trỏ có viền nét đứt 2 px; dòng gợi ý trên thanh công cụ timeline nói chỗ thả.
- **Thanh tua:** đường sin chỉ có khi đã nạp âm thanh (8.7 mục 4, D-86 mục 1), ở cả thanh lớn và thanh gọn; thanh gọn để vị trí nhạc 16 px, lớn hơn thời gian.

**Gộp thẻ (T-169, 2026-12-08).** Hai thẻ Xem trước và Chỉnh sửa thành một thẻ **Dựng** (en Studio, `#tab-build`); thanh trên còn ba thẻ: Dựng, Thư viện, Cài đặt. Một sân khấu duy nhất là sân khấu của Editor (chọn, kéo, công cụ vẽ, lớp phủ), nên thao tác trên sân khấu dùng được ở cả Cơ bản lẫn Nâng cao (Ctrl+Z hoàn tác). Cột trái là Phong cách video (khối Áp cho, ô, preset; Ctrl+B, thu gọn còn dải mỏng), cột phải là Thuộc tính (Ctrl+Alt+B). Chưa chọn widget thì Thuộc tính mở đầu bằng mục Bài và Track (phần inspector cũ của Xem trước), rồi tới các mục của khung. **Cơ bản** mở với Timeline đóng: dưới khung là thanh phát lớn (có sóng âm), dải Cảnh và lưới track; Ctrl+J mở Timeline. **Nâng cao** mở sẵn Timeline (hàng Cảnh và làn Nhạc đã nằm trong đó nên không còn dải Cảnh; thanh phát gọn một hàng). Mỗi chế độ nhớ bố cục panel riêng. Rê ô phong cách vẽ thử ngay trên sân khấu chung. Chưa mở dự án: vùng thả tệp lớn, bảng MIDI/schema và thông báo nằm thế chỗ khung.
