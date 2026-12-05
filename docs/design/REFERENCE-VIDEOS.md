# Video tham chiếu: ý tưởng, mức tái hiện và lộ trình

> Năm video YouTube làm **nguồn ý tưởng** cho preset và widget. Ta không có bản quyền các video đó: video và khung hình chỉ nằm ở `references/` trên máy từng người (bị `.gitignore`, tạo lại bằng `bash scripts/references/fetch.sh`, xem `references/README.md`). Repo chỉ lấy **ngôn ngữ trình bày** (bố cục, cách dùng màu, kiểu chuyển động), không dùng tên bài, tên kênh, logo, hình nền hay âm nhạc của họ trong preset, mã hay tài liệu ngoài mục ghi công (`CREDITS.vi.md`).

Preset ở cột Preset nằm trong repo [dawviz/dawviz-community](https://github.com/dawviz/dawviz-community) (`presets/scene/`, T-16), trừ `paper-*` dựng sẵn ở repo này; `<dawviz-community>` trong lệnh dưới là bản clone repo đó.

| # | Video | Kênh (ghi công) | Tệp tham chiếu | Preset | Mức tái hiện |
|---|---|---|---|---|---|
| 1 | Bản nhạc nền trắng, thanh nốt ngang | Usagin_P | `references/frames/01-usagin-last-dice/` | ``paper-light-1x1.json`` (và `paper-*` có sẵn) | Gần khớp |
| 2 | Khuông nhạc phát sáng trên nền ảnh tối, hạt, visualizer dọc | tn-shi | `references/frames/02-tn-shi-synthesis/` | ``dark-score-16x9.json`` | Khá khớp (thiếu ảnh nền và dữ liệu phase của người dùng; có thêm confetti nền, đồng hồ, bản nhạc nghiêng) |
| 3 | Bảng điều khiển phân tích nhạc nền hồng nhạt | Emocute | `references/frames/03-emocute-kawaii-bass/` | `analysis-dashboard-16x9.json` | Khá khớp (có STEMS theo track, VECTORSCOPE; loudness là dBFS, LUFS thật chờ T-108) |
| 4 | Khung dọc có parallax, nghiêng, đường vector | Silentroom | `references/frames/04-silentroom-limen/` (đoạn từ 1:01: `late/`) | `mirror-panels-16x9.json` | Trung bình (hai tấm tối có phản chiếu, vectorscope, bokeh nền; thiếu nghiêng phối cảnh và độ sâu theo lớp) |
| 5 | Hai khuông nhạc phát sáng cuộn đều trên nền ảnh tối, tuyết, thẻ tên bài | PYKAMIA | `references/frames/05-pykamia-was/` | `glow-score-scroll-16x9.json` | Khá khớp (thiếu ảnh nền, phông có chân, tuyết nền độc lập với nốt) |

## Cách đối chiếu bằng trình duyệt

```bash
cd apps/web && npx vite --port 5311 &              # hoặc thêm --serve vào lệnh dưới
node scripts/references/shot.mjs <dawviz-community>/presets/scene/dark-score-16x9.json --times 0:20,0:40 --out references/shots
```

Cách khác, dùng chính skill dawviz (cách C): `node plugins/dawviz/skills/dawviz/scripts/dawviz.mjs --repo . --project bai.mid --audio bai.wav --preset <dawviz-community>/presets/scene/glow-score-scroll-16x9.json --frames 30,90 --out-dir references/shots`; `--audio` là cần thiết cho widget âm thanh, và từ lược đồ 0.14.0 khung chỉ được chụp sau khi bản nhạc và phổ đã xong.

Script `shot.mjs` mở ứng dụng bằng Playwright, nạp dự án (mặc định `test/fixtures/Reaper/BigProject4.rpp`), nhập preset ở cột Phong cách rồi chụp canvas ở các mốc. Đặt ảnh chụp cạnh khung tham chiếu để chỉnh. Fixture không có âm thanh nên các visualizer âm thanh (cột, sóng) không hiện trong ảnh chụp; kiểm riêng bằng dự án có audio.

## Video 1 (Usagin_P): đã làm

Bố cục `paper-*` đã dựa trên kênh này (D-51, [UI-DIRECTION](UI-DIRECTION.md)). Lần này đối chiếu thêm và làm `paper-light`:

- Dòng đếm thứ hai là **Num played events: a/b (pct)** với a, b tính cả sự kiện bắt đầu và kết thúc nốt (b = 2 × số nốt): placeholder mới `{events}`, `{events_total}`, `{events_pct}`.
- Tiêu đề mảnh hơn (bản gốc dùng nét Light 300; **Space Grotesk 300 đã đóng gói** (T-109), chỉ nạp khi scene dùng chữ mảnh; mục Chữ có ô **Độ đậm** Mảnh/Thường/Đậm), chữ đếm xám nhạt hơn, vạch phát hồng mảnh (1 px), tên hợp âm không đậm.
- **Cách lật trang (đã xem lại ở 30 fps; đối chiếu 2026-12-01):** nốt không rơi mà nằm trên lưới cột cố định. Vùng nốt chia **hai nửa** (trái, phải), mỗi nửa 4 phách; cả trang = một ô nhịp 8 phách. Vạch phát hồng mảnh quét hết nửa trái rồi nửa phải; nửa trái vẫn giữ nốt đã phát (đậm #383838) trong lúc vạch phát ở nửa phải. Khi vạch phát về đầu nửa trái, nửa trái được thay bằng nốt mới và nửa phải mờ dần (nhoè) rồi trống. Ngay khi nốt vang, thanh của nó **tụt vài px (≈ 6 px trên ảnh 720) rồi hồi về trong ≈ nửa giây**. Nốt sắp tới chỉ hiện ngay trước vạch phát (≈ 0,1–0,3 s), từ xám rất nhạt đậm dần tới #383838 khi tới vạch.
- **Cách làm mới (0.15.0):** `paper-light-1x1` dùng Piano Roll chế độ **Trang** (`scrollMode: PAGE`, `pageUnit: BARS`, `pageBars: 1`, `revealAhead: 0.25`, vùng nốt rộng ≈ 916 pt cho khớp 407/480 chiều ngang video), `revealFade: true` (nốt sắp tới đậm dần `#E6E6E6` → `#383838`) và `noteStyle.base.bounceAmount: 6`, `bounceMs: 450` (nảy nhẹ).
- Còn lệch: chế độ Trang (một trang = cả hai nửa) với `revealAhead` ngắn đã cho đúng nhịp "nửa trái giữ nốt đã phát, nửa phải chạy sau"; chỉ khác chỗ lúc lật trang, nửa phải của trang cũ **tắt ngay** thay vì mờ dần (nhoè) như video. Đề xuất nếu cần: thêm `pageFade` (ms) cho nốt của trang trước, làm sau. Thanh nốt đang vang chưa tách hai phần (video: phần đã phát đậm, phần còn lại xám). Dòng nhật ký nốt của video hiện cả năm nốt gần nhất, ta hiện một dòng rồi `+N`; chưa có nhãn phiên bản nhỏ ở góc dưới. Bố cục phách của video là ô nhịp 8 phách; bài ở 4/4 sẽ có trang 4 phách, nên đặt `pageBars` theo bài.

## Video 2 (tn-shi): đã làm phần lớn

`dark-score-16x9` ghép: Particles (mảnh vuông nhiều màu theo track), **Bản nhạc** phát sáng (glow, aura theo phách) với **màu quầng đổi theo keyframe** (tím → xanh → đỏ, tính năng mới), cột âm thanh đối xứng ở trái, sóng oscilloscope ở phải, tên bài `{title}()`, "Next phase in: `{phase_remaining}`" và dải `[ {pitch_classes} ]`.

| Phần của video | Tình trạng |
|---|---|
| Nền ảnh nhân vật | Có cơ chế (`Derived.background`), nhưng ảnh là tài nguyên phiên của người dùng, không nằm trong preset |
| Phase `Synthesis.xxx()` | Cần người dùng đặt phase ở dự án; preset mặc định dùng tên bài |
| Dải phím `[ C C# E G# A# ]` giữ nguyên vị trí từng nốt | Chủ dự án quyết định **bỏ** (PITCH_STRIP không làm): dải `[ {pitch_classes} ]` dùng Ô chữ như cũ |
| Phiến màu bay lớn, mờ (bokeh) | **Đã làm (0.15.0):** `PARTICLES` có `originX: AMBIENT` (hạt nền liên tục), `sizeSpread`, hình `BOKEH`/`RING`; vẫn chưa mờ theo độ sâu |
| Ký hiệu nhịp `4/4`, `3/4` ở góc | Có `BAR_BEAT`/`TEMPO_INFO`, chưa đặt vào preset |

## Video 3 (Emocute): lộ trình

Bảng gồm sáu ô đánh số (FIFTHS, STEMS, METER, NOTES, DEGREE, DOTS) trên nền hồng nhạt, chữ mono, viền mảnh.

| Ô | Đã có | Còn thiếu |
|---|---|---|
| 00 FIFTHS (vòng quãng năm, đa giác nối các lớp cao độ đang vang, vòng tiến độ ô nhịp) | **Đã làm:** `PITCH_WHEEL` nâng cấp (nhãn bậc La Mã, nút tròn, nối nốt đang vang, vòng tiến độ ô nhịp/cả bài, số phách, vòng nốt bass, giữa hiện bậc hợp âm, dòng dưới hợp âm), `KEY_SCALE` | không |
| 01 STEMS (nhiều đường sóng, mỗi stem một dòng) | `AUDIO_SPECTRUM` kiểu Waveform cho một nguồn; **widget `STEMS` (Sóng từng track, 0.15.0):** mỗi track một hàng, đường sóng dựng từ nốt (không cần âm thanh), nhãn 3 chữ in hoa, hàng đang vang tô hồng | **Chưa làm:** tách stem thật từ một tệp âm thanh (ta chỉ có một tệp âm thanh; T-108) |
| 02 METER (waveform + LUFS, scope, spectrum, vector) | Waveform, Oscilloscope, Spectrum; **loudness thật đã làm (T-108, 0.15.0):** chỗ giữ `{lufs_m}` (momentary 400 ms), `{lufs_s}` (short-term 3 s), `{lufs_i}` (integrated, cổng −70 LUFS và −10 LU) theo ITU-R BS.1770 / EBU R128 (lọc K-weighting, bảng `lufsM`/`lufsS`/`lufsI` tính sẵn trong `audioFeatures.ts`); `{level}`, `{level_avg}`, `{peak_db}` vẫn là dBFS tính từ RMS (không phải LUFS), kèm `{lows}`/`{mids}`/`{highs}` | Vectorscope đã làm (T-105). Preset mẫu `analysis-dashboard-16x9.json` dùng `{lufs_m}`/`{lufs_i}` như video |
| 03 NOTES (piano roll nhỏ có vạch ô nhịp, nhãn hợp âm trên đầu) | `PIANO_ROLL` + lưới ô nhịp (`grid`: vạch ô nhịp, vạch phách mờ, số ô nhịp; 2026-11-25), tên nốt trên phím (`keyboard.labels`), `CHORD_DETECTION` | nhãn hợp âm gắn trên Piano Roll (chủ dự án đã bỏ ở T-121), viền khung |
| 04 DEGREE (dải ô bậc hợp âm: I, Imaj7, VIm7…, ô đang phát tô đậm, ô kế tiếp) | **Đã làm:** widget `DEGREE` (Bậc hợp âm: gom theo ô nhịp/nửa ô/phách/mỗi lần đổi, hàng phụ, dải chức năng T/SD/D, số ô nhịp), chỗ giữ `{degree}`, `{next_chord}`, `{next_degree}`, `{chord_count}`, `{key}` | không |
| 05 DOTS (lưới chấm theo thời gian × cao độ, độ chia lưới, tỉ lệ nốt thấp/cao) | **Đã làm:** widget `DOTS` (Lưới chấm: lưới 1/4 đến 1/32, số hàng tối đa), `{lows}`/`{mids}`/`{highs}` (cần âm thanh) | không |
| Khung ô có số thứ tự, nhãn nhỏ | **Đã làm:** widget `PANEL` (Khung ô: viền, tiêu đề đánh số, hàng số liệu tới 6 cột); primitive vẽ `poly` (đường gấp khúc/đa giác); preset `analysis-dashboard-16x9.json` ghép bố cục video 3 | không |

Thứ tự đề xuất: widget Khung ô → Degree → Dots → vòng quãng năm nâng cấp (**đã làm**, T-107) → (cần dữ liệu mới) loudness (một phần), stems, vectorscope (chưa).

## Video 4 (Silentroom, từ 1:01 đến hết): đã làm phần lớn

Nền đen; các khung dọc (đường vector uốn cong, piano roll mảnh) **lệch parallax** khi camera trôi, hơi **nghiêng phối cảnh**, kèm **phản chiếu** mờ phía dưới và hạt bokeh mờ nhiều lớp.

| Hiệu ứng | Đã có | Còn thiếu |
|---|---|---|
| Parallax theo lớp | xoay 2D (`layout.rotation`, `anchor`), `scale`, keyframe mọi thuộc tính số, **camera 2D** (`canvas.camera`, T-34c: phóng, dời, trôi, rung) | độ sâu mỗi widget (`depth`) để lệch theo góc nhìn: chưa có; có thể giả bằng keyframe `layout.x` khác nhau theo từng lớp |
| Nghiêng phối cảnh | — | biến đổi phối cảnh cho cả khung widget (Canvas 2D chỉ có affine: cần chia lưới tam giác hoặc vẽ widget ra bề mặt phụ rồi chiếu) |
| Đường vector (Lissajous/vectorscope) | **Đã làm (0.15.0, T-105):** bộ phân tích stereo (`scopeL`/`scopeR`) và widget `VECTORSCOPE` (vệt mờ dần, khung, trục) | không |
| Piano roll dạng đường mảnh, phản chiếu | `PIANO_ROLL` (độ dày, `heightScale`), **phản chiếu** `effects.reflect` (0.15.0, T-106: lật dọc, mờ dần) | không |
| Bokeh, mờ theo độ sâu, bloom | `shadowBlur` làm glow, Particles `AMBIENT` + `BOKEH` (0.15.0) | mờ theo độ sâu (`ctx.filter` không đồng đều giữa trình duyệt; cần thử ở Export Worker), bloom toàn khung |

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

## Quyết định: chuỗi cảnh và chia sẻ preset (D-66)

> **Cập nhật 2026-11-24 (D-69):** chuỗi cảnh nay làm bằng precomp trong scene (lớp `COMP` + sổ `scene.comps`, lồng tối đa 4 cấp) trên timeline lớp của Editor, không còn manifest riêng; ý "thời gian cục bộ trong cảnh, dữ liệu nhạc theo toàn bài" và phần chia sẻ bên dưới giữ nguyên.

Video 2 và 4 đổi giao diện theo đoạn nhạc. Thay vì một preset khổng lồ tự chia thời gian, ta dùng **nhiều preset trọn vẹn + manifest thời gian của dự án**:

- **Manifest** là dạng lưu của chuỗi cảnh: danh sách `{preset, từ, đến, chuyển cảnh}` và một lớp chung luôn bật. Nó đi cùng dự án, không nằm trong preset. Preset không chứa mốc thời gian nào, nên dùng lại cho bài dài ngắn khác nhau.
- **Thời gian cục bộ**: trong một cảnh, `t_cảnh = t − từ`; keyframe và `time.progress` tính theo cảnh. Render Core vẫn tất định (chỉ thêm offset).
- **Không làm** mốc theo phần trăm bài, phase chia đều hay một preset dùng chung tự co giãn.
- **Chia sẻ**: A. bộ preset (`collection`, chọn từng preset hoặc một preset lẻ; không mốc thời gian, không tệp DAW) và C. dự án đầy đủ (DAW + manifest + preset đã dùng). Không có kiểu "bộ preset kèm kịch bản".
- **Trùng tên khi nhập**: hỏi người dùng ghi đè hoặc đổi tên (không tự quyết); chuỗi cảnh tham chiếu bằng id nội bộ.
- **Lưu ý khi làm**: id widget phải có không gian tên theo cảnh; mọi cảnh cùng tỉ lệ khung; chỉ vẽ cảnh đang hiện hoặc đang chuyển, Bản nhạc dựng sẵn cho từng cảnh; mỗi cảnh có nền riêng; preset chia sẻ không được chứa tên bài, tên track hay đường dẫn tệp.

## Task đề xuất (đã vào `PROGRESS`)

| ID | Việc | Phụ thuộc |
|---|---|---|
| T-104 | Camera ảo và độ sâu: `depth` mỗi widget, parallax theo quỹ đạo camera (keyframe được), sau đó nghiêng phối cảnh. Đo chi phí ở Export Worker trước | spike nhỏ về chiếu phối cảnh trên Canvas 2D |
| T-105 | Stereo trong bộ phân tích âm thanh (L/R, mid/side) và widget Vectorscope | `audioFeatures.ts` |
| T-106 | Hậu kỳ: phản chiếu, mờ theo độ sâu, bloom; hạt mờ (bokeh) | T-104 (độ sâu) |
| T-107 | Widget Khung ô, Degree, Dots (video 3): **xong** | `KEY_SCALE`, `CHORD_DETECTION` |
| T-108 | Loudness (momentary/integrated/peak): **xong** (0.15.0); nhiều nguồn âm thanh (stems): chưa làm | `audioFeatures.ts`, `audioEngine.ts` |
| T-109 | Đóng gói thêm Space Grotesk 300 (tiêu đề mảnh của video 1): **xong**. Dải phím `[ C C# … ]` giữ ô cố định: **bỏ** theo quyết định chủ dự án | — |

Gộp với việc "thống nhất khả năng keyframe cho mọi widget" đã bàn: mỗi hiệu ứng mới ở trên phải keyframe được ngay từ đầu.
