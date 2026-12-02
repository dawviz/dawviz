---
doc: COMMUNITY-CONTENT.md
doc_title: "Tài nguyên (assets) và bộ kiểu (presets) do cộng đồng đóng góp"
section: "5. Cách đóng góp"
path: "5. Cách đóng góp"
chunk: 5-cach-dong-gop.md
source_lines: 52-59
source_sha1: 2b38ddba80
ids: [D-42, D-43]
---
## 5. Cách đóng góp

1. Fork [dawviz/dawviz-community](https://github.com/dawviz/dawviz-community), thêm tệp vào đúng thư mục, chạy `node ../dawviz/scripts/community/build-index.mjs --root . --out index.json` (cần bản clone repo chính đặt cạnh, đã `npm ci`) để kiểm và ghi lại `index.json`. Commit bằng `git commit -s` để có dòng `Signed-off-by` (DCO, D-42).
2. Mở pull request, ghi nguồn và giấy phép; kiểm duyệt viên cộng đồng duyệt theo D-43 ([design/EXPRESSIONS.md](../../design/EXPRESSIONS.md) §6.4).
3. Gỡ tài nguyên khi chủ sở hữu yêu cầu hợp lệ.

**Không dùng Git?** Mở issue bằng mẫu [Gửi preset cộng đồng](../../../.github/ISSUE_TEMPLATE/preset-submit.yml): trong ứng dụng bấm **Chia sẻ thành preset…** để tạo `.dawviz-preset.zip`, kéo tệp vào issue, chọn giấy phép SPDX (CC0-1.0, CC-BY-4.0, CC-BY-SA-4.0, MIT, Apache-2.0, OFL-1.1, BSD-2-Clause, BSD-3-Clause, ISC), ghi tên tác giả và nguồn từng tài nguyên, và xác nhận bạn có quyền phân phối. Người duy trì giải gói, đặt vào đúng thư mục và mở pull request thay bạn (giữ tên bạn là tác giả); từ đó quy trình kiểm tự động và duyệt như mọi đóng góp khác. Issue thiếu giấy phép hoặc nguồn sẽ bị hỏi lại, không được đưa vào thư viện.
