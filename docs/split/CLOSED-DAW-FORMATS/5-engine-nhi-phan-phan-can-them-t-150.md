---
doc: CLOSED-DAW-FORMATS.md
doc_title: "Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**"
section: "5. Engine nhị phân: phần cần thêm (T-150)"
path: "5. Engine nhị phân: phần cần thêm (T-150)"
chunk: 5-engine-nhi-phan-phan-can-them-t-150.md
source_lines: 80-95
source_sha1: 73399ab951
ids: [ERR_NO_NOTES, ERR_UNSUPPORTED_FORMAT, REQ-BIN-02, REQ-BIN-08]
---
## 5. Engine nhị phân: phần cần thêm (T-150)

**Đã làm 2026-11-29** mục 1–6 (cú pháp JSON cuối cùng ở `schemas/README.md`, mục "Mở rộng cho định dạng đóng"; test `test/binary-closed.test.js`). Khác đề xuất: `transform` cần mục `header` riêng (đọc trên byte gốc); `check` của `scan` dùng mảng `$peek` (≤ 16 byte) thay vì hàm đọc số; không khớp entry ZIP nào thì báo `ERR_UNSUPPORTED_FORMAT`. Mục 7 (bảng lớp) chưa làm. **Bổ sung T-153:** `find` trừ ngân sách theo số vị trí đã quét thật (trước đó trừ cả khoảng `[from, to)`, làm chuỗi `find` nối tiếp từng kết quả không dùng được trên tệp MB); thêm `ast.allowEmpty` (track không nốt, không `ERR_NO_NOTES`), xem REQ-BIN-08.

Mỗi mục là khai báo có giới hạn, không có mã tuỳ ý, giữ REQ-BIN-02/03:

1. **`transform: xorKeystream`** (Pro Tools): chạy một lần sau khi đọc header, tham số là biểu thức trên trường header (`from`, `delta`, `keyIndex: byte | page4k`). Đầu ra cùng cỡ đầu vào, ≤ `maxFileBytes`. Hàm trắng `modInv256(mul, seed)`.
2. **Mảng `scan`**: tại mỗi vị trí trong vùng, nếu khớp byte dẫn (`lead`) và biểu thức `check` trên phần peek đúng thì đọc phần tử, không thì tiến 1 byte. Mỗi lần thử hụt tính vào `maxBinaryNodes`; vùng con không vượt vùng cha.
3. **Hàm `find(hex, từ, đến)`**: trả vị trí đầu tiên trong vùng hoặc −1. Mỗi byte quét tính vào ngân sách phép tính; mẫu tìm là hằng ≤ 32 byte, không dùng regex.
4. **Kiểu `uint` n byte** (1–6, LE/BE; `bytes` có thể là biểu thức): luôn < 2^53.
5. **Nhận diện chỉ theo magic** (schema không khai đuôi tệp) và **chọn tệp trong ZIP/gói**: `container: { zip: "<mẫu đường dẫn>" , exclude: [...] }` dùng `readZipDirectory` sẵn có, chỉ giải nén một entry. Giao diện gom thư mục `.logicx` kéo vào thành ZIP ảo, hoặc cho kéo thẳng `ProjectData`.
6. **Hàm `rtfText(s)`** (tên marker Logic): lấy đoạn chữ cuối trước `}` của RTF Cocoa, ≤ 256 ký tự.
7. **Bảng lớp** (Cubase giai đoạn 2): kiểu `classRef` cấp id lúc đọc, tối đa 4096 lớp, tên ASCII ≤ 64; id sai thì lỗi rõ ràng, không đoán.

Thứ tự: 4, 5, 6 cho Logic; 1, 2, 3, 4 cho Pro Tools; 2, 3 cho Cubase giai đoạn 1. Mục 7 làm khi có tệp Cubase có nốt.
