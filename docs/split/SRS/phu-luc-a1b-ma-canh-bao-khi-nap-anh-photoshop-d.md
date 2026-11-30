---
doc: SRS.md
doc_title: "ĐẶC TẢ YÊU CẦU PHẦN MỀM (SOFTWARE REQUIREMENTS SPECIFICATION - SRS)"
section: "Phụ lục A1b: Mã cảnh báo khi nạp ảnh Photoshop (D-79)"
path: "9. PHỤ LỤC > Phụ lục A1b: Mã cảnh báo khi nạp ảnh Photoshop (D-79)"
chunk: phu-luc-a1b-ma-canh-bao-khi-nap-anh-photoshop-d.md
source_lines: 1267-1277
source_sha1: 42f046aa2b
ids: [D-79, WARN_PSD_ADJUSTMENT, WARN_PSD_BLEND, WARN_PSD_EFFECTS, WARN_PSD_FLATTENED, WARN_PSD_LAYER_SKIPPED, WARN_PSD_MASK_DROPPED]
---
### Phụ lục A1b: Mã cảnh báo khi nạp ảnh Photoshop (D-79)

| Mã | Khi nào | Xử lý |
| :--- | :--- | :--- |
| `WARN_PSD_BLEND` | Chế độ hoà trộn Photoshop không có trong Canvas 2D (dissolve, linear burn, vivid/linear/pin light, hard mix, darker/lighter color, subtract, divide) | Dùng chế độ gần nhất |
| `WARN_PSD_EFFECTS` | Lớp có hiệu ứng lớp (bóng đổ, phát sáng, viền…) | Bỏ hiệu ứng; nạp Một ảnh nếu cần giữ |
| `WARN_PSD_ADJUSTMENT` | Lớp điều chỉnh (Levels, Curves…) | Bỏ lớp |
| `WARN_PSD_MASK_DROPPED` | Mặt nạ hoặc clipping không dựng được (lớp vừa clipping vừa có mặt nạ, nhóm có clipping, lớp nền không phải ảnh) | Bỏ mặt nạ, giữ lớp |
| `WARN_PSD_FLATTENED` | Nhóm lồng quá `MAX_COMP_DEPTH` hoặc hết `MAX_COMPS` | Đặt lớp của nhóm vào nhóm cha, nhân độ đục và trạng thái ẩn của nhóm |
| `WARN_PSD_LAYER_SKIPPED` | Ảnh lớp quá 8192 px hoặc bị kho tài nguyên phiên từ chối (20 MB/ảnh, 200 MB/phiên) | Bỏ lớp |
