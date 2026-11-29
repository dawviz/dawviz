---
doc: PARSER-SRS.md
doc_title: "SRS — Đặc tả yêu cầu: Thư viện parser DAW Visualizer"
section: "3.9 Binary theo schema"
path: "3. Yêu cầu chức năng > 3.9 Binary theo schema"
chunk: 3-9-binary-theo-schema.md
source_lines: 105-114
source_sha1: 705cc42c1b
ids: [D-62, D-80, ERR_SCHEMA_INVALID, ERR_UNSUPPORTED_FORMAT, REQ-BIN-01, REQ-BIN-02, REQ-BIN-03, REQ-BIN-04, REQ-BIN-05, REQ-BIN-06, REQ-BIN-07, REQ-FMT-08]
---
### 3.9 Binary theo schema
- **REQ-BIN-01** Schema JSON `schemaVersion: 1` mô tả cấu trúc byte và mục `ast` ánh xạ (xem `schemas/README.md`).
- **REQ-BIN-02** Mọi đọc byte bị chặn trong vùng hợp lệ; `count`/`length` không hợp lệ hoặc quá lớn → lỗi, không cấp phát theo giá trị trong file.
- **REQ-BIN-03** Biểu thức do bộ phân tích riêng đánh giá; hàm trắng `min max floor ceil round abs len beatsToTicks clamp`; tên `__proto__`, `constructor`, `prototype` bị cấm; có ngân sách phép tính (5e7), nút, độ sâu.
- **REQ-BIN-04** Schema sai → `ERR_SCHEMA_INVALID`; file không khớp `magic` → `ERR_UNSUPPORTED_FORMAT`; schema được chọn theo `extensions` + `magic`; schema người dùng nạp được ưu tiên hơn schema dựng sẵn.
- **REQ-BIN-05** (D-62) Hỗ trợ định dạng dòng sự kiện có trạng thái ngầm: `$last` trong phần tử mảng (phần tử liền trước); `ast.index` dựng bảng tra một lần (`list` | `collect` | khoá → giá trị cuối) dùng như biến `tên[khoá]`; `inner` lồng trong `each` (flatMap, `inner` không phải mảng = rỗng); `ast.warnings[]` `{when, code: WARN_*, message}`; `ast.sourceFormat`, `ast.sourceVersion`; hàm trắng `splitNum(chuỗi, ngăn, i)` và `basename(đường_dẫn)`; `tracks.let` (biến riêng của track) và `tracks.automation[]` (`kind` volume|pan|mute, `each/inner`, `tick`, `value`) cho lane `{kind, points}` đã sắp theo tick (trùng tick: điểm sau thắng) kèm `timeSeconds` theo TempoMap. Không nới lỏng ràng buộc an toàn của REQ-BIN-02/03.
- **REQ-BIN-06** (D-62) Schema dựng sẵn `schemas/flp.schema.json` (sinh sang `packages/binary/src/builtin-schemas.js` bằng `node scripts/gen-builtin-schemas.mjs`; test kiểm hai bên khớp). Xem REQ-FMT-08.

- **REQ-BIN-07** (D-80, T-150, ĐÃ LÀM 2026-11-29) Mở rộng engine cho định dạng đóng (Logic/Pro Tools/Cubase), mọi thứ khai báo có giới hạn, không eval, không phụ thuộc mới, giữ REQ-BIN-02/03: (1) `header` + `transform: {type:"xorKeystream", from, delta, keyIndex: byte|page4k}` — đọc header trên byte gốc, giải XOR ra bản sao cùng cỡ ≤ `maxFileBytes`, `key[k]=(k*delta)&0xFF`, mỗi schema một transform, thiếu `header` → `ERR_SCHEMA_INVALID`; hàm trắng `modInv256(mul, seed)`; (2) mảng `scan: {lead, check, skip}` với `$peek` (Uint8Array ≤ 16 byte): mỗi vị trí thử kể cả hụt tính vào `maxBinaryNodes`, phần tử phải tiến ≥ 1 byte và không vượt vùng; (3) hàm `find(hex, from, to)` (mẫu hằng 1–32 byte, mỗi byte quét trừ ngân sách phép tính, kẹp vào tệp); (4) kiểu `uint` `bytes` 1–6 (kẹp 0–6, 0 → 0, < 2^53); (5) schema chỉ theo magic (`extensions` rỗng/vắng; đuôi khớp xét trước, thứ tự người dùng > dựng sẵn giữ nguyên); (6) `container.zip {match, exclude, pick: first|shortest}` dùng `readZipDirectory`/`extractEntry` (giữ mọi giới hạn ZIP), chỉ giải nén một entry, biến `$containerMatches`/`$containerEntry` cho `ast.warnings`, không khớp → `ERR_UNSUPPORTED_FORMAT`; (7) hàm `rtfText(s)` (≤ 256 ký tự, không regex do người dùng cung cấp). **Giới hạn:** `readBinary` đồng bộ không mở ZIP (chỉ `parseBinaryWithSchema`/`parseProject`); `keyIndex` là hằng, không phải biểu thức; `$peek` không có hàm đọc số; chưa có bảng lớp `classRef` (Cubase giai đoạn 2). Cú pháp: `schemas/README.md`; test: `test/binary-closed.test.js`.
