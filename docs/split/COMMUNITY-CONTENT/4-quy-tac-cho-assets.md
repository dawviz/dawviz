---
doc: COMMUNITY-CONTENT.md
doc_title: "Tài nguyên (assets) và bộ kiểu (presets) do cộng đồng đóng góp"
section: "4. Quy tắc cho assets"
path: "4. Quy tắc cho assets"
chunk: 4-quy-tac-cho-assets.md
source_lines: 57-65
source_sha1: 8ec285cc23
ids: [OI-13]
---
## 4. Quy tắc cho assets

* Chỉ nhận tệp **bạn có quyền phân phối**: tự tạo, hoặc giấy phép cho phép phân phối lại (CC0, CC-BY, OFL cho phông, MIT/Apache). **Không nhận** tệp không rõ nguồn.
* Mỗi tài nguyên nằm trong thư mục riêng có `LICENSE` (hoặc dòng SPDX trong `meta.json`), `meta.json` ghi tên, tác giả, nguồn, giấy phép, và (với CC-BY) dòng ghi công cần hiển thị.
* Ưu tiên tệp nhỏ. Giới hạn của `build-index`: ảnh nền ≤ 2 MiB, phông ≤ 10 MiB mỗi tệp (đủ cho phông CJK như Noto Sans SC, OI-13); nên dùng WOFF2 khi có.
* **Phông** chỉ nhận giấy phép phông mở: `OFL-1.1`, `Apache-2.0`, `MIT`, `CC0-1.0`. Tệp phông phải là WOFF2/WOFF/TTF/OTF thật (kiểm magic bytes). Thư mục có nhiều tệp (Regular, Bold…) thì mỗi tệp là một mục, tên mục kèm tên tệp.
* **Ảnh nền** phải là PNG/JPEG/WebP thật, cạnh ≤ 8192 px (đọc từ header).
* Phông chữ ngoài repo (người dùng tự nạp) vẫn dùng được; xem REQ-GRAPHICS cho việc nạp phông trước khi xuất.
