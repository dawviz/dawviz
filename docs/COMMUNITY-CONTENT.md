# Tài nguyên (assets) và bộ kiểu (presets) do cộng đồng đóng góp

> Cách tổ chức thư mục `presets/` và `assets/`, định dạng tệp, quy tắc giấy phép và kế hoạch tách thành **repo riêng** để cộng đồng đóng góp mà không cần đụng vào mã ứng dụng.

## 1. Hiện trạng và mục tiêu

* **Đã tách (T-16, 2026-12-02):** nội dung cộng đồng ở repo riêng [dawviz/dawviz-community](https://github.com/dawviz/dawviz-community): `presets/scene/` (phong cách video), `presets/note-style/`, `assets/`, `index.json` ở gốc (sinh tự động, có băm SHA-256) và CI kiểm bằng bộ kiểm của repo chính. Cộng đồng đóng góp bằng pull request vào repo đó.
* **Repo chính** chỉ giữ bộ dựng sẵn mà ứng dụng và test cần: `presets/scene/paper-16x9.json` (phong cách Bản in mặc định), `paper-1x1.json` (test vẽ), `presets/note-style/` (kiểu nốt dựng sẵn) và `presets/schema/`. Hai bản Paper này không nằm trong danh mục cộng đồng, nên Thư viện không hiện trùng với phong cách dựng sẵn.

## 2. Cấu trúc

```text
presets/
  schema/note-style.schema.json   JSON Schema cho preset kiểu nốt
  note-style/<slug>.json          một preset một tệp
assets/
  fonts/<slug>/                   phông + LICENSE + meta.json
  backgrounds/<slug>/             ảnh nền + LICENSE + meta.json
```

Cây trên là cấu trúc của repo cộng đồng; `index.json` (danh mục sinh tự động, có băm SHA-256 từng tệp) nằm ở gốc repo đó.

## 3. Định dạng preset kiểu nốt

```json
{
  "schemaVersion": "0.1.0",
  "kind": "note-style",
  "name": "Neon",
  "author": "DAW Visualizer team",
  "license": "Apache-2.0",
  "description": "Nốt mảnh, phát sáng mạnh, sáng cả khi chờ.",
  "style": { "cornerRadius": 4, "heightScale": 0.7, "glow": 0.9 }
}
```

* `style` là một phần của `NoteStyle` (REQ-GRAPHICS-07): chỉ ghi trường khác mặc định; trường lạ bị bỏ qua, giá trị ngoài miền bị kẹp khi nạp (REQ-STORAGE-02).
* Tệp phải là JSON hợp lệ, dưới 16 KB, tên tệp là slug chữ thường `a-z0-9-`.
* Trường `license` bắt buộc, giá trị SPDX (ví dụ `CC0-1.0`, `Apache-2.0`, `CC-BY-4.0`).

### Gói `.dawviz-preset.zip` (T-24)

Nút **Chia sẻ thành preset…** trong ứng dụng tạo gói gồm `preset.json` (lược đồ [`presets/schema/preset-pack.schema.json`](../presets/schema/preset-pack.schema.json): `format`, `formatVersion`, `kind` = `scene` / `note-style` / `easing` / `particle`, `name`, `author`, `license`, `description`, `payload`, `assets`) và thư mục `assets/` (ảnh, SVG, phông) với SHA-256 từng tệp. Kiểm trước khi gửi: `npm run preset:check -- --community <gói>.dawviz-preset.zip`. Khi nạp gói (và khi chạy lệnh này) từng tài nguyên bị kiểm: ≤ 20 MB mỗi tệp và ≤ 200 MB cả gói, loại theo magic bytes, SVG không có `<script>`/`on*=`/`<foreignObject>`/liên kết ngoài, cạnh ảnh ≤ 8192 px (đọc từ header, không giải mã); ở chế độ `--community` gói phải mang theo mọi ảnh mà scene dùng.

## 4. Quy tắc cho assets

* Chỉ nhận tệp **bạn có quyền phân phối**: tự tạo, hoặc giấy phép cho phép phân phối lại (CC0, CC-BY, OFL cho phông, MIT/Apache). **Không nhận** tệp không rõ nguồn.
* Mỗi tài nguyên nằm trong thư mục riêng có `LICENSE` (hoặc dòng SPDX trong `meta.json`), `meta.json` ghi tên, tác giả, nguồn, giấy phép, và (với CC-BY) dòng ghi công cần hiển thị.
* Ưu tiên tệp nhỏ (ảnh nền ≤ 2 MB, phông WOFF2).
* Phông chữ ngoài repo (người dùng tự nạp) vẫn dùng được; xem REQ-GRAPHICS cho việc nạp phông trước khi xuất.

## 5. Cách đóng góp

1. Fork [dawviz/dawviz-community](https://github.com/dawviz/dawviz-community), thêm tệp vào đúng thư mục, chạy `node ../dawviz/scripts/community/build-index.mjs --root . --out index.json` (cần bản clone repo chính đặt cạnh, đã `npm ci`) để kiểm và ghi lại `index.json`. Commit bằng `git commit -s` để có dòng `Signed-off-by` (DCO, D-42).
2. Mở pull request, ghi nguồn và giấy phép; kiểm duyệt viên cộng đồng duyệt theo D-43 ([design/EXPRESSIONS.md](design/EXPRESSIONS.md) §6.4).
3. Gỡ tài nguyên khi chủ sở hữu yêu cầu hợp lệ.

**Không dùng Git?** Mở issue bằng mẫu [Gửi preset cộng đồng](../.github/ISSUE_TEMPLATE/preset-submit.yml): trong ứng dụng bấm **Chia sẻ thành preset…** để tạo `.dawviz-preset.zip`, kéo tệp vào issue, chọn giấy phép SPDX (CC0-1.0, CC-BY-4.0, CC-BY-SA-4.0, MIT, Apache-2.0, OFL-1.1, BSD-2-Clause, BSD-3-Clause, ISC), ghi tên tác giả và nguồn từng tài nguyên, và xác nhận bạn có quyền phân phối. Người duy trì giải gói, đặt vào đúng thư mục và mở pull request thay bạn (giữ tên bạn là tác giả); từ đó quy trình kiểm tự động và duyệt như mọi đóng góp khác. Issue thiếu giấy phép hoặc nguồn sẽ bị hỏi lại, không được đưa vào thư viện.

## 6. Tách repo (T-16, xong 2026-12-02)

1. Repo `dawviz/dawviz-community` (mỗi tệp mang giấy phép riêng; không có giấy phép chung). Công cụ kiểm vẫn ở repo chính (`scripts/community/`, `scripts/preset-check/`).
2. CI của repo cộng đồng (`.github/workflows/check.yml`) checkout repo chính, `npm ci`, rồi chạy `build-index.mjs --root . --out index.json --check`: kiểm schema, biểu thức, ngân sách khung, giấy phép, cỡ, và `index.json` phải khớp.
3. Ứng dụng: màn hình "Thư viện" nạp `index.json` **cùng origin** (CSP `connect-src 'self'`, không gọi sang GitHub lúc chạy), kiểm schema và băm trước khi dùng, hoạt động được khi ngoại tuyến (dùng danh mục đã đệm lần trước).
4. Repo chính giữ lại `presets/` mẫu nhỏ để test chạy không cần mạng.

### Tầng dữ liệu của Thư viện (T-25, xong 2026-12-02; giao diện chờ T-160 (e))

* **Cùng origin:** `docs.yml` chạy `node scripts/community/stage-catalog.mjs --src "$COMMUNITY_SRC" --out dist-docs/app/community`: sinh `index.json` mới và chép đúng các tệp mà index trỏ tới (`presets/…`, `assets/…`). `COMMUNITY_SRC` là bản checkout của `dawviz/dawviz-community`; workflow chạy khi `main` đổi và mỗi ngày một lần (để nhận nội dung mới gộp ở repo cộng đồng). `npm run dev` phục vụ cùng đường dẫn `/community/` bằng plugin Vite từ thư mục trong biến `DAWVIZ_COMMUNITY_DIR` (bản clone repo cộng đồng); không đặt thì dùng bộ dựng sẵn của repo chính.
* **Thu hồi:** tệp `revoked.json` ở gốc danh mục, dạng `[{ "sha256" hoặc "path", "reason", "date": "YYYY-MM-DD" }]`. `build-index.mjs` giữ mục trong index và thêm `revoked: { reason, date }`; ứng dụng ẩn mục khỏi danh sách cài, từ chối tải, và cảnh báo người đã cài (`WARN_LIBRARY_INSTALLED_REVOKED`) mà không xoá dự án của họ. Mục thu hồi không còn khớp tệp nào chỉ là cảnh báo khi dựng index.
* **Mã ứng dụng:** `apps/web/src/lib/library.ts` (kiểm index, tải + kiểm băm + đệm, trạng thái `available | installed | update | revoked`, cài/gỡ). Mã lỗi/cảnh báo `ERR_LIBRARY_*`, `WARN_LIBRARY_*` ở SRS Phụ lục A.
* **Mức tin cậy (AD-15):** index hiện chưa có trường mức tin cậy, mọi mục trong index là "Cộng đồng đã duyệt" theo cấu trúc; chưa có tên người duyệt (cần CI phát hành của repo cộng đồng ghi vào index).
* **Chưa làm:** màn hình Thư viện; cài phông và ảnh nền (cần nối với tài nguyên phiên); cài `easing`/`particle`/`note-transition` từ index (index chưa sinh các loại này); danh sách kiểu nốt đã cài chưa hiện ở đâu trong giao diện.

Quy trình kiểm duyệt (CI tự động, 2 người duyệt, phát hành theo băm, thu hồi) và mô hình bảo mật: xem [design/EXPRESSIONS.md](design/EXPRESSIONS.md) mục 5–6.

Các loại preset mới (`note-transition`, `easing`, `particle`, `theme`, `scene`), luồng "Chia sẻ thành preset" trong ứng dụng và tài nguyên của phiên: xem [design/CUSTOMIZATION.md](design/CUSTOMIZATION.md) mục 6.
