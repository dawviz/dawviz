---
doc: UI-DIRECTION.md
doc_title: "Định hướng hình ảnh: khung preview và giao diện web"
section: "8.1 Quyết định và phạm vi"
path: "8. Thiết kế lại cho 1.1 (D-82) > 8.1 Quyết định và phạm vi"
chunk: 8-1-quyet-dinh-va-pham-vi.md
source_lines: 442-451
source_sha1: 71d5debd55
ids: [D-48, D-49, D-51, D-52, D-53, D-54, D-57, D-59, D-82]
---
### 8.1 Quyết định và phạm vi
Ở bản 1.1, toàn bộ giao diện web (Preview, Editor, Settings, các hộp thoại) và màn hình **Thư viện** (T-25) được thiết kế lại trong **một** thế giới thị giác mới (D-82, task T-160). Cấu trúc D + A + E (mục 5.3, D-53) và bảng màu dựng sẵn (mục 5.4) chỉ còn áp dụng cho 1.0. **Đến khi hướng mới được chốt và `apps/web/DESIGN.md` được viết lại, hệ hiện hành vẫn là chuẩn** cho mọi sửa đổi giao diện.

Giữ nguyên (không thuộc phần thiết kế lại):
- Khung video "Bản in" và quy tắc hai thế giới (mục 1, D-51): token app không bao giờ vào khung video; ảnh xem trước của preset trong Thư viện cũng là thế giới video.
- Theme chỉ đổi màu qua bộ token cố định (mục 5, D-52). Bộ token được định nghĩa lại **một lần** trong T-160; bảng màu người dùng đã lưu phải được ánh xạ sang bảng mới, không làm hỏng tuỳ chọn cũ. Theme cộng đồng (1.1) chỉ mở sau khi bộ token mới ổn định.
- Nguyên tắc D-54 (mục 7), Cơ bản/Nâng cao (D-48), ô số cho mọi điều khiển kéo (D-49, D-57), hướng dẫn thay chữ trên giao diện (D-59).
- AA cho mọi theme (quy tắc ở mục 5.4), i18n en/vi và chịu chuỗi tiếng Việt dài, phông có giấy phép OFL tự host (CSP `font-src 'self'`), không thêm phụ thuộc vào `packages/*`.
- Mật độ: chịu 15+ track và inspector Nâng cao dài gấp ba (tiêu chí 4 ở mục 3.6).
