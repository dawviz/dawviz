---
doc: COMMUNITY-CONTENT.md
doc_title: "Tài nguyên (assets) và bộ kiểu (presets) do cộng đồng đóng góp"
section: "6. Tách repo (T-16, xong 2026-12-02)"
path: "6. Tách repo (T-16, xong 2026-12-02)"
chunk: 6-tach-repo-t-16-xong-2026-12-02.md
source_lines: 74-93
source_sha1: 8ec285cc23
ids: [AD-15, ERR_LIBRARY_, WARN_LIBRARY_, WARN_LIBRARY_INSTALLED_REVOKED]
---
## 6. Tách repo (T-16, xong 2026-12-02)

1. Repo `dawviz/dawviz-community` (mỗi tệp mang giấy phép riêng; không có giấy phép chung). Công cụ kiểm vẫn ở repo chính (`scripts/community/`, `scripts/preset-check/`).
2. CI của repo cộng đồng (`.github/workflows/check.yml`) checkout repo chính, `npm ci`, rồi chạy `build-index.mjs --root . --out index.json --check`: kiểm schema, biểu thức, ngân sách khung, giấy phép, cỡ, và `index.json` phải khớp.
3. Ứng dụng: màn hình "Thư viện" nạp `index.json` **cùng origin** (CSP `connect-src 'self'`, không gọi sang GitHub lúc chạy), kiểm schema và băm trước khi dùng, hoạt động được khi ngoại tuyến (dùng danh mục đã đệm lần trước).
4. Repo chính giữ lại `presets/` mẫu nhỏ để test chạy không cần mạng.

### Tầng dữ liệu của Thư viện (T-25, xong 2026-12-02; giao diện chờ T-160 (e))

* **Cùng origin:** `docs.yml` chạy `node scripts/community/stage-catalog.mjs --src "$COMMUNITY_SRC" --out dist-docs/app/community`: sinh `index.json` mới và chép đúng các tệp mà index trỏ tới (`presets/…`, `assets/…`). `COMMUNITY_SRC` là bản checkout của `dawviz/dawviz-community`; workflow chạy khi `main` đổi và mỗi ngày một lần (để nhận nội dung mới gộp ở repo cộng đồng). `npm run dev` phục vụ cùng đường dẫn `/community/` bằng plugin Vite từ thư mục trong biến `DAWVIZ_COMMUNITY_DIR` (bản clone repo cộng đồng); không đặt thì dùng bộ dựng sẵn của repo chính.
* **Thu hồi:** tệp `revoked.json` ở gốc danh mục, dạng `[{ "sha256" hoặc "path", "reason", "date": "YYYY-MM-DD" }]`. `build-index.mjs` giữ mục trong index và thêm `revoked: { reason, date }`; ứng dụng ẩn mục khỏi danh sách cài, từ chối tải, và cảnh báo người đã cài (`WARN_LIBRARY_INSTALLED_REVOKED`) mà không xoá dự án của họ. Mục thu hồi không còn khớp tệp nào chỉ là cảnh báo khi dựng index.
* **Mã ứng dụng:** `apps/web/src/lib/library.ts` (kiểm index, tải + kiểm băm + đệm, trạng thái `available | installed | update | revoked`, cài/gỡ). Mã lỗi/cảnh báo `ERR_LIBRARY_*`, `WARN_LIBRARY_*` ở SRS Phụ lục A.
* **Mức tin cậy (AD-15, 2026-12-03):** mỗi mục có `trust` = `official` (ví dụ chính thức của dự án), `reviewed` (đã duyệt, kèm `reviewedBy`: tên GitHub người duyệt) hoặc `community` (qua CI, chưa có người duyệt ghi tên). Nguồn là `trust.json` ở gốc repo cộng đồng (người duy trì giữ, nên đặt dưới CODEOWNERS): mảng `[{ "path": "presets/scene/x.json" hoặc tiền tố "presets/scene/", "level": "official" | "reviewed", "reviewedBy": ["login"] }]`; khớp cụ thể nhất thắng. Không có `trust.json`, hoặc index cũ thiếu trường, thì ứng dụng coi là `community` (mức thấp nhất). Ba nhãn này nằm trong mức "Cộng đồng đã duyệt" của EXPRESSIONS §6.1 (dựng sẵn không nhãn, tự nạp là "Chưa kiểm duyệt").
* **Trường thêm của index (2026-12-03, vẫn `formatVersion` 1, bản cũ bỏ qua):** `trust`, `reviewedBy`, `aspect` (tỉ lệ khung của scene, từ `canvas.aspectRatio`), `preview` (`{ path, bytes, sha256 }` của `<slug>.preview.png`; `stage-catalog` chép kèm, ứng dụng tải và kiểm băm như mục). Dựng ảnh: `npm run preset:check -- --preview presets/scene/<slug>.preview.png presets/scene/<slug>.json`.
* **Cài các loại (2026-12-03):** scene → Phong cách video; easing → thư viện easing của Graph Editor; kiểu nốt, hạt, chuyển động nốt → áp thẳng vào dự án đang mở (như mở gói); phông và ảnh nền → tài nguyên phiên (`addAsset`, cùng đường với tệp người dùng tự thêm; trạng thái "đã cài" = phiên có tài nguyên cùng SHA-256), ảnh nền còn đặt được làm ảnh nền của phiên.
* **Chưa làm:** danh sách kiểu nốt, hạt, chuyển động nốt đã cài (hiện chỉ áp thẳng, chưa có kho riêng cho các loại này trong ứng dụng); `theme` chưa có trong index.

Quy trình kiểm duyệt (CI tự động, 2 người duyệt, phát hành theo băm, thu hồi) và mô hình bảo mật: xem [design/EXPRESSIONS.md](../../design/EXPRESSIONS.md) mục 5–6.

Các loại preset mới (`note-transition`, `easing`, `particle`, `theme`, `scene`), luồng "Chia sẻ thành preset" trong ứng dụng và tài nguyên của phiên: xem [design/CUSTOMIZATION.md](../../design/CUSTOMIZATION.md) mục 6.
