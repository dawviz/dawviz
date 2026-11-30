---
doc: TECHNICAL-DESIGN.md
doc_title: "THIẾT KẾ KỸ THUẬT CHI TIẾT (TECHNICAL DESIGN) — DAW VISUALIZER"
section: "7.2 Quyết định kỹ thuật"
path: "7. Đường ống xuất video ⚪ (M3; Spike 1 là cơ sở) > 7.2 Quyết định kỹ thuật"
chunk: 7-2-quyet-dinh-ky-thuat.md
source_lines: 438-446
source_sha1: 6d4c3ab685
ids: [AT-03, D-01, D-63, ERR_EXPORT_FAILED, ERR_NO_SUPPORTED_ENCODER, SOI-10]
---
### 7.2 Quyết định kỹ thuật
- **Đích ghi:** File System Access (`showSaveFilePicker`, tên tệp chốt **trước** vòng render) nếu có; không thì tích luỹ chunk trong bộ nhớ rồi tải xuống. Cảnh báo RAM khi ước tính > 1 GB không có File System Access (R-01).
- **MP4 fast-start:** `MuxerAdapter` bọc Mediabunny; ghi vào bộ nhớ (Blob) dùng `fastStart: 'in-memory'` (đã đo cho `ftyp moov mdat`). **Ghi thẳng đĩa (T-09, SOI-10):** MP4/MOV dùng `fastStart: 'reserve'` khi biết thời lượng và có trần số gói: muxer dành chỗ ở đầu tệp cho `moov`, ghi nó vào đó lúc đóng tệp, nên không phải giữ cả tệp trong RAM. `exportPlan.reservePacketCounts`: video = số khung × 1,1 + 8; âm thanh = thời lượng ÷ cận dưới mẫu mỗi gói (AAC 1024, MP3 1152, Opus 10 ms) × 1,33 + 16; FLAC/PCM không có cận chắc → quay về `in-memory`. Vượt trần thì Mediabunny ném lỗi (không ghi tệp hỏng thầm lặng). Kiểm bằng test node với Mediabunny thật (`exportFastStart.test.ts`: `moov` trước `mdat` qua `StreamTarget` ghi theo vị trí); **chưa kiểm ghi thật qua File System Access trên Chrome và `ffprobe` ở tệp lớn, nên SOI-10 vẫn [VERIFY]**.
- **Bậc dự phòng codec:** H.264+AAC/MP4 → H.264 video-only/MP4 → VP9(VP8)+Opus/WebM → `ERR_NO_SUPPORTED_ENCODER`. Silent AAC mặc định TẮT (D-01).
- **Đồng bộ A/V:** mẫu audio đầu timestamp 0 trùng khung video đầu; bù priming AAC; kiểm bằng AT-03. Cam kết ±2 ms chỉ cho desktop (R-11).
- **Bản nhạc (D-63):** bản dựng có sẵn từ Xem trước đi theo `ExportJob.notation`; Export Worker chỉ vẽ (§5.11). Còn widget đang dựng thì hộp thoại khoá nút xuất.
- **Wake Lock** trong khi xuất; Worker lỗi → `ERR_EXPORT_FAILED`, giữ phiên, cho thử lại.
- **Bộ nhớ:** mỗi `VideoFrame` phải `close()` ngay; `ImageBitmap`/`AudioData` cũng vậy; kiểm bằng test dài (xuất 90 s 1080p60 không tăng bộ nhớ tuyến tính).
