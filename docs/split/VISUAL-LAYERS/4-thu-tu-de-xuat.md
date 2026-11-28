---
doc: VISUAL-LAYERS.md
doc_title: "Lớp đồ hoạ: nạp PSD, hình học, phát sáng theo nhạc **[ĐỀ XUẤT, chưa chốt]**"
section: "4. Thứ tự đề xuất"
path: "4. Thứ tự đề xuất"
chunk: 4-thu-tu-de-xuat.md
source_lines: 67-75
source_sha1: 7e3e55b2bf
ids: []
---
## 4. Thứ tự đề xuất

| Bước | Việc | Ước lượng | Phụ thuộc |
|---|---|---|---|
| 1 | `blend` cho WidgetSpec (**xong 2026-11-28**: 17 chế độ, ô Hoà trộn ở Sắp xếp, precomp truyền cho lớp con) + nguồn dải tần + nốt theo dải cao độ (**xong 2026-11-28**: `audio.bass|mid|high`, `note.hit.low|mid|high`; lọc theo track = tập track của widget) | 2–3 ngày | — |
| 2 | Widget Hình (**xong 2026-11-28**, đúng thiết kế T-134 ở WIDGET-REVAMP §4.1: chữ nhật, elip, đa giác, sao, đường thẳng, đường tự do Bézier; tô màu/gradient, nét, **cắt nét**, phát sáng, lặp lưới/quanh tâm; lược đồ 0.10.0) | 3–4 ngày | — |
| 3 | Phát sáng cấp widget | 1–2 ngày | đo hiệu năng |
| 4 | Nạp PSD: tách lớp, blend, ẩn/độ đục, chữ giữ ảnh, ảnh ghép | 4–6 ngày | quyết định thêm ag-psd; bước 1 |
| 5 | Mặt nạ, clipping mask, dựng lại bóng đổ/phát sáng ngoài | 3–4 ngày | bước 4 |
