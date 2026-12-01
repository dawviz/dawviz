---
doc: REFERENCE-VIDEOS.md
doc_title: "Video tham chiếu: ý tưởng, mức tái hiện và lộ trình"
section: "Video 3 (Emocute): lộ trình"
path: "Video 3 (Emocute): lộ trình"
chunk: video-3-emocute-lo-trinh.md
source_lines: 44-64
source_sha1: dad2cbe552
ids: []
---
## Video 3 (Emocute): lộ trình

Bảng gồm sáu ô đánh số (FIFTHS, STEMS, METER, NOTES, DEGREE, DOTS) trên nền hồng nhạt, chữ mono, viền mảnh.

| Ô | Đã có | Còn thiếu |
|---|---|---|
| 00 FIFTHS (vòng quãng năm, đa giác nối các lớp cao độ đang vang, vòng tiến độ ô nhịp) | **Đã làm:** `PITCH_WHEEL` nâng cấp (nhãn bậc La Mã, nút tròn, nối nốt đang vang, vòng tiến độ ô nhịp/cả bài, số phách, vòng nốt bass, giữa hiện bậc hợp âm, dòng dưới hợp âm), `KEY_SCALE` | không |
<<<<<<< HEAD
| 01 STEMS (nhiều đường sóng, mỗi stem một dòng) | `AUDIO_SPECTRUM` kiểu Waveform cho một nguồn | **Chưa làm:** nhiều nguồn/stem cùng lúc; ta chỉ có một tệp âm thanh (T-108) |
| 02 METER (waveform + LUFS, scope, spectrum, vector) | Waveform, Oscilloscope, Spectrum; **loudness thật đã làm (T-108, 0.15.0):** chỗ giữ `{lufs_m}` (momentary 400 ms), `{lufs_s}` (short-term 3 s), `{lufs_i}` (integrated, cổng −70 LUFS và −10 LU) theo ITU-R BS.1770 / EBU R128 (lọc K-weighting, bảng `lufsM`/`lufsS`/`lufsI` tính sẵn trong `audioFeatures.ts`); `{level}`, `{level_avg}`, `{peak_db}` vẫn là dBFS tính từ RMS (không phải LUFS), kèm `{lows}`/`{mids}`/`{highs}` | Vectorscope đã làm (T-105). Preset mẫu `analysis-dashboard-16x9.json` vẫn dùng `{level}`/`{level_avg}`: đổi sang `{lufs_m}`/`{lufs_i}` khi muốn khớp video |
=======
| 01 STEMS (nhiều đường sóng, mỗi stem một dòng) | `AUDIO_SPECTRUM` kiểu Waveform cho một nguồn; **widget `STEMS` (Sóng từng track, 0.15.0):** mỗi track một hàng, đường sóng dựng từ nốt (không cần âm thanh), nhãn 3 chữ in hoa, hàng đang vang tô hồng | **Chưa làm:** tách stem thật từ một tệp âm thanh (ta chỉ có một tệp âm thanh; T-108) |
| 02 METER (waveform + LUFS, scope, spectrum, vector) | Waveform, Oscilloscope, Spectrum; **một phần loudness:** chỗ giữ `{level}`, `{level_avg}`, `{peak_db}` là **dBFS tính từ RMS, không phải LUFS** (chưa lọc K-weighting), kèm `{lows}`/`{mids}`/`{highs}` | LUFS thật (K-weighting, integrated), **vectorscope** (cần dữ liệu trái/phải): chưa làm |
>>>>>>> origin/main
| 03 NOTES (piano roll nhỏ có vạch ô nhịp, nhãn hợp âm trên đầu) | `PIANO_ROLL` + lưới ô nhịp (`grid`: vạch ô nhịp, vạch phách mờ, số ô nhịp; 2026-11-25), tên nốt trên phím (`keyboard.labels`), `CHORD_DETECTION` | nhãn hợp âm gắn trên Piano Roll (chủ dự án đã bỏ ở T-121), viền khung |
| 04 DEGREE (dải ô bậc hợp âm: I, Imaj7, VIm7…, ô đang phát tô đậm, ô kế tiếp) | **Đã làm:** widget `DEGREE` (Bậc hợp âm: gom theo ô nhịp/nửa ô/phách/mỗi lần đổi, hàng phụ, dải chức năng T/SD/D, số ô nhịp), chỗ giữ `{degree}`, `{next_chord}`, `{next_degree}`, `{chord_count}`, `{key}` | không |
| 05 DOTS (lưới chấm theo thời gian × cao độ, độ chia lưới, tỉ lệ nốt thấp/cao) | **Đã làm:** widget `DOTS` (Lưới chấm: lưới 1/4 đến 1/32, số hàng tối đa), `{lows}`/`{mids}`/`{highs}` (cần âm thanh) | không |
| Khung ô có số thứ tự, nhãn nhỏ | **Đã làm:** widget `PANEL` (Khung ô: viền, tiêu đề đánh số, hàng số liệu tới 6 cột); primitive vẽ `poly` (đường gấp khúc/đa giác); preset `analysis-dashboard-16x9.json` ghép bố cục video 3 | không |

Thứ tự đề xuất: widget Khung ô → Degree → Dots → vòng quãng năm nâng cấp (**đã làm**, T-107) → (cần dữ liệu mới) loudness (một phần), stems, vectorscope (chưa).
