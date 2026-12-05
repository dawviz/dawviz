---
doc: SPIKE-4-NOTATION.md
doc_title: "Spike 4: bản nhạc (notation) bằng VexFlow, phát sáng từng nốt, nét tay"
section: "S3: đạt"
path: "6. Kết quả > S3: đạt"
chunk: s3-dat.md
source_lines: 105-115
source_sha1: 16eb332df7
ids: []
---
### S3: đạt

Layout `BigProject4` (dày nhất), 1920×1080, 30 fps, 4.500 khung, Export-like Worker (`OffscreenCanvas` + `VideoFrame`), ms/khung trung bình (300 khung đầu → 300 khung cuối):

| | Không cache, không sáng | Không cache, Quầng | Không cache, Mềm (`shadowBlur`) | Cache bitmap, Quầng |
|---|---|---|---|---|
| Chromium 159 | 2,25 (1,51 → 2,43) | 2,82 | 3,17 | 2,16 |
| Firefox 159 | 5,40 (4,32 → 5,34) | 5,82 | 8,48 | 5,25 |

Không có hiện tượng chậm dần kiểu lỗi phông (5 → 44 ms): chênh đầu/cuối là do mật độ nốt thay đổi theo bài. Cache bitmap chỉ lợi ~10% nên chưa làm. Mặc định **Quầng**; **Mềm** là tuỳ chọn (ghi rõ "chậm hơn"). Xuất thử trong ứng dụng (Chromium, 1080×1080, bài 21 s có widget Bản nhạc): 1,9–2,1 s.
