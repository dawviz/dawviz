---
doc: SRS.md
doc_title: "ĐẶC TẢ YÊU CẦU PHẦN MỀM (SOFTWARE REQUIREMENTS SPECIFICATION - SRS)"
section: "Phụ lục A: Mã lỗi"
path: "9. PHỤ LỤC > Phụ lục A: Mã lỗi"
chunk: phu-luc-a-ma-loi.md
source_lines: 1214-1255
source_sha1: 7226991ac1
ids: [D-79, ERR_ARCHIVE_INVALID, ERR_ARCHIVE_TOO_LARGE, ERR_AST_INVALID, ERR_AST_TOO_LARGE, ERR_AUDIO_DECODE, ERR_AUDIO_TOO_LONG, ERR_AUDIO_TOO_MANY, ERR_EXPORT_FAILED, ERR_EXPORT_STALLED, ERR_FILE_TOO_LARGE, ERR_FRAME_TIMEOUT, ERR_LIBRARY_ENTRY_INVALID, ERR_LIBRARY_FETCH, ERR_LIBRARY_HASH_MISMATCH, ERR_LIBRARY_INDEX_INVALID, ERR_LIBRARY_INDEX_VERSION, ERR_LIBRARY_REVOKED, ERR_LIBRARY_TOO_LARGE, ERR_LIBRARY_UNSUPPORTED_KIND, ERR_NO_NOTES, ERR_NO_SUPPORTED_ENCODER, ERR_NO_SUPPORTED_ENV, ERR_PACK_HASH, ERR_PACK_INVALID, ERR_PARSER_TIMEOUT, ERR_PRESET_INVALID, ERR_PRESET_TOO_LARGE, ERR_PSD_EMPTY, ERR_PSD_INVALID, ERR_PSD_TOO_DEEP, ERR_PSD_TOO_LARGE, ERR_PSD_TOO_MANY_LAYERS, ERR_PSD_UNSUPPORTED, ERR_SCHEMA_INVALID, ERR_SCHEMA_NEWER, ERR_STORAGE_FAILED, ERR_UNSUPPORTED_FORMAT, NFR-SEC-04, REQ-AUDIO-01]
---
### Phụ lục A: Mã lỗi

| Mã | Điều kiện | Gợi ý cho người dùng |
| :--- | :--- | :--- |
| `ERR_FILE_TOO_LARGE` | File vượt giới hạn kích thước | Cắt/đơn giản hóa dự án hoặc xuất MIDI. |
| `ERR_ARCHIVE_TOO_LARGE` | Giải nén vượt 300 MB, tỉ lệ > 1:30 hoặc quá nhiều entry ZIP | Kiểm tra file; có thể là file lỗi hoặc độc hại. |
| `ERR_ARCHIVE_INVALID` | ZIP hỏng hoặc có đường dẫn không hợp lệ | Xuất lại file từ DAW/ứng dụng. |
| `ERR_PARSER_TIMEOUT` | Phân tích quá 10 giây | Thử file nhỏ hơn hoặc xuất MIDI. |
| `ERR_UNSUPPORTED_FORMAT` | Định dạng *chưa hỗ trợ* (`.bwproject`, MIDI SMPTE, `.flp` sai magic), nội dung không khớp đuôi file hoặc không khớp magic của schema | Làm theo hướng dẫn trong màn hình nhập file. |
| `ERR_AST_INVALID` | Dữ liệu sau phân tích không hợp lệ | Báo lỗi kèm vị trí; thử xuất MIDI. |
| `ERR_AST_TOO_LARGE` | Quá 500,000 nốt | Tách đoạn hoặc bỏ bớt track. |
| `ERR_NO_NOTES` | Không có nốt nào sau khi lọc (kèm lý do nếu có: chỉ có clip Session View; chỉ tham chiếu `.mid` ngoài chưa nạp) | Bật hiển thị track ẩn, chọn `.als` khác trong gói, nạp `.mid` đi kèm hoặc chọn file khác. |
| `ERR_SCHEMA_INVALID` | Schema nhị phân sai hoặc thiếu mục `ast` | Sửa schema theo `schemas/README.md`. |
| `ERR_NO_SUPPORTED_ENV` | Môi trường thiếu `DecompressionStream` | Dùng Chrome/Edge bản mới. |
| `ERR_AUDIO_DECODE` | Trình duyệt không giải mã được audio | Đổi sang `.wav`/`.mp3`; vẫn có thể tiếp tục không audio. |
| `ERR_AUDIO_TOO_LONG` | Audio dài hơn giới hạn giải mã | Cắt ngắn audio. |
| `ERR_AUDIO_TOO_MANY` | Số stem hoặc tổng thời lượng stem vượt giới hạn (REQ-AUDIO-01) | Gộp bớt stem (theo nhóm nhạc cụ) hoặc chỉ nạp stem của track cần hiện. |
| `ERR_PRESET_INVALID` | Preset hỏng hoặc sai lược đồ: không phải JSON, không phải đối tượng, thiếu `schemaVersion`/`canvas`, phiên bản quá cũ (< 0.3), vượt giới hạn độ sâu (12), số nút (20 000), widget (64), độ dài chuỗi (4096) hoặc mảng (1024) | Dùng preset khác. |
| `ERR_PRESET_TOO_LARGE` | Tệp preset lớn hơn 1 MiB (kiểm trước khi đọc, NFR-SEC-04) | Dùng preset nhỏ hơn. |
| `ERR_SCHEMA_NEWER` | Dữ liệu từ phiên bản mới hơn (preset: phiên bản chính.phụ lớn hơn 0.4; Project Pack: phiên bản chính lớn hơn 1) | Cập nhật ứng dụng. |
| `ERR_PACK_INVALID` | Project Pack thiếu `manifest.json`, thiếu tệp dự án nguồn, manifest sai dạng hoặc nêu tệp không có trong gói | Xuất lại gói từ ứng dụng. |
| `ERR_PACK_HASH` | Một tệp trong Project Pack không khớp băm SHA-256 trong manifest (gói hỏng hoặc bị sửa) | Lấy lại bản gốc của gói. |
| `ERR_LIBRARY_INDEX_INVALID` | `index.json` của thư viện cộng đồng hỏng hoặc sai `format`/`formatVersion`/`entries` (T-25) | Dùng bản đệm ngoại tuyến nếu có; báo người duy trì danh mục. |
| `ERR_LIBRARY_INDEX_VERSION` | `formatVersion` của index mới hơn bản ứng dụng hiểu (T-25) | Cập nhật ứng dụng. |
| `ERR_LIBRARY_FETCH` | Tải từ thư viện thất bại (mạng, HTTP, thiếu `crypto.subtle`); `details.url`, `details.status` (T-25) | Dùng bản đệm; thử lại khi có mạng. |
| `ERR_LIBRARY_TOO_LARGE` | Phản hồi vượt giới hạn (index 4 MB, mục 20 MB) (T-25) | Không dùng dữ liệu. |
| `ERR_LIBRARY_HASH_MISMATCH` | Tệp của mục sai cỡ hoặc sai SHA-256 so với index; không bao giờ trả dữ liệu sai băm, không đệm (T-25) | Thử lại; nếu lặp lại, báo người duy trì danh mục. |
| `ERR_LIBRARY_REVOKED` | Mục đã bị thu hồi (`revoked` trong index) nên từ chối tải/cài; `details.reason` (T-25) | Không cài. |
| `ERR_LIBRARY_UNSUPPORTED_KIND` | Loại mục chưa cài được (hiện chỉ `scene`, `note-style`) (T-25) | Chờ bản sau. |
| `ERR_LIBRARY_ENTRY_INVALID` | Nội dung mục không phải preset hợp lệ dù đúng băm; `details.cause` là mã của bộ đọc preset (T-25) | Không cài. |
| `ERR_PSD_INVALID` | Tệp không phải PSD (thiếu chữ ký `8BPS`) hoặc ag-psd không đọc được (D-79) | Mở lại tệp trong Photoshop và lưu thành .psd. |
| `ERR_PSD_UNSUPPORTED` | Tệp PSB (Large Document Format, phiên bản 2) | Lưu lại thành .psd. |
| `ERR_PSD_TOO_LARGE` | Tệp PSD lớn hơn 200 MB | Giảm cỡ hoặc gộp lớp. |
| `ERR_PSD_TOO_MANY_LAYERS` | Hơn 512 lớp trong tệp, hoặc vượt `MAX_FLAT_WIDGETS` sau khi trải precomp | Gộp bớt lớp hoặc nạp Một ảnh. |
| `ERR_PSD_EMPTY` | Tệp không có lớp (Tách lớp) hoặc không có ảnh ghép (Một ảnh) | Nạp theo cách còn lại. |
| `ERR_PSD_TOO_DEEP` | Không còn chỗ cho thêm một precomp (đủ `MAX_COMPS` hoặc đang mở precomp sâu nhất) | Nạp Một ảnh, hoặc nạp ở cấp ngoài. |
| `ERR_STORAGE_FAILED` | Không ghi được phiên vào IndexedDB (lỗi khác ngoài hết dung lượng) | Lưu Project Pack để giữ công việc. |
| `ERR_NO_SUPPORTED_ENCODER` | Không có bộ mã hóa phù hợp (Tier 4) | Dùng Chrome/Edge bản mới trên Windows/macOS. |
| `ERR_EXPORT_FAILED` | Export Worker lỗi bất ngờ | Thử lại; hạ độ phân giải hoặc dùng Export Range. |
| `ERR_EXPORT_STALLED` | Watchdog thời gian thật (T-30): Export Worker không báo tiến độ quá 10 s (60 s trước khung đầu, 180 s khi đóng tệp) nên bị huỷ; tệp ghi dở bị bỏ | Thử lại; hạ độ phân giải, bớt lớp hoặc dùng Export Range. |
| `ERR_FRAME_TIMEOUT` | Xem trước: một khung vẽ quá 2 s (T-30); phát bị dừng | Ẩn bớt lớp, giảm hạt và phát sáng. |
