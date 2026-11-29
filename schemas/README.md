# Schema nhị phân (`schemaVersion: 1`)

Parser nhị phân (`@dawviz/parser-binary`) không chứa mã riêng cho từng DAW. Một file JSON mô tả (1) cách đọc byte và (2) cách ánh xạ sang AST. Dùng cho `.bwproject` hoặc bất kỳ định dạng nhị phân nào khi đã biết cấu trúc. Ví dụ chạy được: `demo-dbin.schema.json`.

Dùng: `parseProject('x.dbin', buf, { schemas: [schemaJson] })` — schema được chọn theo `extensions` + `magic`; schema **không khai đuôi** (`extensions` rỗng/vắng) vẫn được chọn khi `magic` khớp (đuôi khớp được xét trước). Schema do người dùng nạp được thử **trước** schema dựng sẵn.

**Schema dựng sẵn:** `flp.schema.json` (FL Studio ≥ 12, D-62) là ví dụ đầy đủ cho định dạng dòng sự kiện TLV có trạng thái ngầm; `cubase.schema.json` (Cubase `.cpr` giai đoạn 1, D-80/T-153) là ví dụ đầy đủ cho định dạng đóng đọc bằng `find` (chuỗi `find` nối tiếp từng kết quả bằng `$last`, đọc tại vị trí tìm được bằng `offset` + `peek`, `ast.allowEmpty`); sau khi sửa phải chạy `node scripts/gen-builtin-schemas.mjs` để cập nhật `packages/binary/src/builtin-schemas.js` (test báo nếu quên). Phân tích thiết kế: [docs/spikes/SPIKE-3-FLP.md](../docs/spikes/SPIKE-3-FLP.md).

## Khung

```json
{ "schemaVersion": 1, "id": "...", "name": "...", "version": 1,
  "extensions": ["bwproject"], "magic": {"ascii":"BTWG","offset":0} ,
  "endian": "big|little",
  "root":  { "fields": [ ... ] },
  "types": { "TenKieu": { "endian": "little", "fields": [ ... ] } },
  "ast":   { ... } }
```

## Trường (`fields[]`)

| Khóa | Ý nghĩa |
|---|---|
| `name` | tên biến (`[A-Za-z_][A-Za-z0-9_]*`); `skip` và `assert` có thể bỏ tên |
| `type` | `u8 i8 u16 i16 u32 i32 u64 i64 f32 f64` (u64/i64 vượt 2^53 là lỗi), `vlq`, `leb128`, `uint` (n byte, xem dưới), `ascii latin1 utf8 utf16le utf16be` (cần `length`), `cstring`, `bytes`, `skip`, `computed` (cần `expr`), `struct` (cần `fields`), `array`, `switch`, hoặc tên một kiểu trong `types` |
| `length` | số byte của chuỗi/bytes/skip; với kiểu phức hợp thì giới hạn **vùng** đọc (không đọc lố, con trỏ nhảy tới cuối vùng) |
| `endian` | ghi đè big/little cho trường này |
| `when` | chỉ đọc nếu biểu thức đúng |
| `offset`, `peek` | nhảy tới offset tuyệt đối; `peek:true` quay lại vị trí cũ sau khi đọc |
| `align` | căn con trỏ lên bội số N sau khi đọc |
| `array` | `of` (kiểu phần tử) + một trong `count` / `size` (số byte) / `until` (`"end"` hoặc biểu thức, `$item` là phần tử vừa đọc, `$index` là chỉ số của nó) / `scan` (quét tìm phần tử, xem dưới) |
| `switch` | `on` (biểu thức), `cases` {giá trị: kiểu}, `default` |
| `{ "assert": "expr", "message": "..." }` | dừng với lỗi nếu sai (kiểm version, v.v.) |

Trong biểu thức dùng được: biến đã đọc (từ trong ra ngoài), `parent`, `root`, `$index`, `$pos`, `$remaining`, `$last` (phần tử liền trước của cùng mảng, `undefined` ở phần tử đầu), `.` và `[]`, toán tử số học/bit/so sánh/logic/`?:`, hàm `min max floor ceil round abs len beatsToTicks clamp exp range splitNum basename modInv256 find rtfText` (`range(n)` = `[0 … n-1]`, kẹp 0–4096, để sinh mẫu nội suy) (`splitNum("12.3.0.72", ".", 1)` = 3; `basename("C:\\a\\kick.wav")` = `"kick"`). **Không** có eval/Function; tên `__proto__ constructor prototype` bị cấm; có giới hạn số phép tính, số nút, độ sâu.

## Mở rộng cho định dạng đóng (T-150, REQ-BIN-07)

Mọi thứ dưới đây là khai báo có giới hạn (không eval, không mã tuỳ ý), giữ nguyên ràng buộc vùng/ngân sách của REQ-BIN-02/03. Dùng cho Logic Pro, Pro Tools, Cubase (xem [CLOSED-DAW-FORMATS](../docs/parser/CLOSED-DAW-FORMATS.md)).

### `uint` — số nguyên n byte

```json
{ "name": "pos", "type": "uint", "bytes": 5 }
{ "name": "v", "type": "uint", "bytes": "n", "endian": "big" }
```
`bytes` là số hoặc biểu thức, **kẹp về 0–6** (0 → 0, không đọc byte nào; âm → 0; > 6 → 6). Theo `endian` của trường/schema; kết quả luôn < 2^53. Thiếu byte trong vùng → lỗi `ERR_AST_INVALID`; thiếu `bytes` → `ERR_SCHEMA_INVALID`.

### `header` + `transform` — giải XOR theo luồng khoá (Pro Tools)

```json
{ "header": { "endian": "little", "fields": [ { "name": "xorType", "type": "u8", "offset": 18 }, { "name": "seed", "type": "u8", "offset": 19 } ] },
  "transform": { "type": "xorKeystream", "from": 20,
                 "delta": "header.xorType == 5 ? (-modInv256(11, header.seed)) & 255 : modInv256(53, header.seed)",
                 "keyIndex": "page4k" },
  "root": { "fields": [ { "type": "skip", "length": 20 }, ... ] } }
```
- `header` (mục cấp schema, `fields` như `root`) được đọc **trước, trên byte gốc**. Trong biểu thức của `transform` dùng `header.tên` (hoặc `tên` trần); trong `root` và `types` dùng `header.tên` (có sẵn như một biến gốc).
- `transform` (tối đa một): `type: "xorKeystream"`, `from` (số/biểu thức, mặc định 0, 0…cỡ tệp), `delta` (bắt buộc, số nguyên; chỉ lấy 8 bit thấp), `keyIndex`: `"byte"` (mặc định; chỉ số khoá = `off & 0xFF`) hoặc `"page4k"` (`(off >> 12) & 0xFF`). `key[k] = (k * delta) & 0xFF`, XOR vào mọi byte từ `from` tới hết tệp.
- `keyIndexOn` (tuỳ chọn): biểu thức trên trường header trả `"byte"` hoặc `"page4k"`, thắng `keyIndex`; dùng khi một schema phải nhận cả hai đời (Pro Tools: kiểu XOR 1 theo byte, kiểu 5 theo trang), vd. `"header.xorType == 5 ? 'page4k' : 'byte'"`. Giá trị khác → `ERR_AST_INVALID`.
- Engine tạo **bản sao** cùng cỡ (≤ `maxFileBytes`), bản gốc không đổi; `root` (offset tính từ đầu tệp, nên header 20 byte vẫn nằm trong `root` nếu cần `skip`) và `find` đọc trên bản đã giải. `transform` mà thiếu `header`, sai `type`/`keyIndex` → `ERR_SCHEMA_INVALID`; header cụt, `from`/`delta` không nguyên hoặc ngoài tệp → `ERR_AST_INVALID`.
- `modInv256(mul, seed)`: `i` nhỏ nhất trong 0…255 có `(i*mul) & 0xFF == seed & 0xFF`, không có thì -1.

### `scan` — mảng quét tìm phần tử (khối lồng không có chỉ mục)

```json
{ "name": "kids", "type": "array", "of": "Block", "length": "bsize - 2",
  "scan": { "lead": "5a", "check": "$peek[2] == 0 && $peek[1] < 16", "skip": 0 } }
```
Trong vùng của mảng (`length` nếu có, nếu không là vùng cha), ở mỗi vị trí: nếu các byte khớp `lead` (hex 1–32 byte) **và** `check` đúng (bỏ `check` = luôn đúng) thì đọc một phần tử rồi nhảy qua nó, không thì tiến 1 byte.
- `$peek`: `Uint8Array` ≤ 16 byte bắt đầu từ vị trí đang thử (đã cắt theo vùng); dùng `$peek[i]` và `len($peek)`; thêm `$pos` (vị trí thử), `$remaining` (số byte còn tới cuối vùng), `$index`. (Không có hàm đọc số tại vị trí: ghép từ byte, vd. `$peek[3] | $peek[4] << 8`.)
- `skip` (số/biểu thức): bỏ N byte đầu vùng trước khi quét.
- Mỗi vị trí thử, kể cả hụt, tính vào `maxBinaryNodes` (vượt → `ERR_AST_TOO_LARGE`). Phần tử phải tiến ≥ 1 byte và không vượt vùng (nếu không → `ERR_AST_INVALID`). `scan` không đi cùng `count`/`size`/`until`.

### `find(hex, from, to)` — tìm mẫu byte

`find("4d644e4c42", $pos, $pos + $remaining)` trả vị trí đầu tiên của mẫu trong `[from, to)` trên bộ đệm đang đọc (đã giải `transform`), hoặc -1 (không thấy, `from`/`to` không nguyên, hoặc rỗng; ngoài tệp thì kẹp vào `[0, cỡ tệp]`). Mẫu là hex hằng 1–32 byte (sai → `ERR_SCHEMA_INVALID` nếu viết thẳng trong biểu thức, `ERR_AST_INVALID` nếu tính lúc chạy); không regex. Mỗi vị trí **đã quét thật** (tới chỗ khớp, hoặc hết khoảng nếu không thấy) trừ 1 vào ngân sách phép tính (5e7): một chuỗi `find` nối tiếp từng kết quả chỉ tốn cỡ tệp. Mẫu mỗi kênh một lần: `{ "name": "p", "type": "computed", "expr": "$index == 0 ? find(\"…\", 0, 1e9) : ($last.p < 0 ? -1 : find(\"…\", $last.p + 1, 1e9))" }` trong mảng `count` cố định, rồi lọc `p >= 0` ở `ast.tracks.filter`.

### `rtfText(s)` — tên marker Logic

Chữ cuối cùng trước dấu `}` cuối của RTF Cocoa (bỏ control word `\xxx`, nhóm `{}`; giải `\'hh`, `\uN`, `\{ \} \\`), cắt ≤ 256 ký tự. Nhận chuỗi hoặc `Uint8Array`; kiểu khác → `""`.

### `container` — chọn tệp trong ZIP

```json
{ "extensions": ["logicx"], "magic": { "hex": "2347c0ab" },
  "container": { "zip": { "match": "**/Alternatives/*/ProjectData", "exclude": ["**/Project File Backups/**"], "pick": "first" } },
  "ast": { "warnings": [ { "when": "$containerMatches > 1", "code": "WARN_LOGIC_ALTERNATIVES" } ] } }
```
Khi tệp vào là ZIP, engine dùng `readZipDirectory` (giữ `maxZipEntries`, `maxUnzippedBytes`, chặn zip-slip), tìm entry (không phải thư mục) khớp `match` và không khớp `exclude` (≤ 16 mẫu), **chỉ giải nén một entry** rồi đọc nó bằng schema (`magic` áp lên tệp bên trong). Tệp không phải ZIP vẫn đọc thẳng (kéo thẳng `ProjectData`).
- Mẫu đường dẫn: `*` = bất kỳ ký tự trừ `/`; `**` = bất kỳ ký tự kể cả `/`; `**/` = không hoặc nhiều thư mục; còn lại khớp nguyên văn, phân biệt hoa/thường; đường dẫn > 1024 ký tự không khớp. Không dùng regex.
- `pick`: `"first"` (mặc định, thứ tự central directory), `"shortest"` (tên ngắn nhất) hoặc `"name"` (tên nhỏ nhất theo thứ tự chữ, không phụ thuộc thứ tự trong ZIP). Nhiều entry khớp → biến `$containerMatches` (số entry khớp; 0 nếu tệp vào không phải ZIP) và `$containerEntry` (tên entry đã chọn) dùng được trong `ast.warnings[].when` và các biểu thức `ast`.
- Không entry nào khớp → `ERR_UNSUPPORTED_FORMAT` (có `details.pattern`). Với schema `container` và tệp ZIP: khớp đuôi thì chọn ngay; schema không khai đuôi chỉ được chọn khi ZIP có entry khớp `match`. `readBinary` (đồng bộ) không xử lý `container`; dùng `parseBinaryWithSchema`/`parseProject`.

## Ánh xạ AST (`ast`)

```json
"ast": {
  "title": "title", "ppq": "ppq", "timeUnit": "ticks | beats",
  "tempo":  { "each": "tempos", "as": "t", "tick": "t.tick", "bpm": "t.bpm", "num": "...", "den": "..." },
  "tracks": { "each": "tracks", "as": "tr", "filter": "...", "name": "tr.name", "muted": "(tr.flags & 1) == 1",
    "notes": { "each": "tr.notes", "as": "n", "pitch": "n.pitch", "startTick": "n.start",
               "durationTick": "n.dur", "endTick": "...", "velocity": "n.vel", "channel": "..." } }
}
```

### Định dạng dòng sự kiện có trạng thái ngầm (FLP)

- **Trạng thái chạy:** trong phần tử mảng, thêm trường `computed` dùng `$last`, ví dụ `{ "name": "pat", "type": "computed", "expr": "id == 65 ? v : ($last.pat || 0)" }` — mỗi sự kiện mang theo "pattern hiện tại".
- **`ast.index`** (dựng một lần, dùng như biến trong mọi biểu thức): `{ "tên": { "each", "as", "filter", "inner"?, "key", "value", "collect"? } }`. Mặc định `key → giá trị cuối`; `"collect": true` cho `key → mảng`; `"list": true` (không cần `key`) cho một mảng. Truy cập `tên[khoá]` (khoá thiếu → `undefined`).
- **`inner`:** trong `each` (dùng được ở `tracks.notes`, `tempo`, `index`), `"inner": { "each", "as", "filter" }` duyệt lồng kiểu flatMap; biểu thức giá trị thấy cả biến ngoài lẫn trong; `inner.each` không trả mảng thì coi là rỗng.
- **`ast.markers`:** `{ "each", "as", "filter"?, "inner"?, "tick", "name" }` — mỗi phần tử thành một marker `meta.markers` (tick đổi theo `ppq`/`timeUnit`; bản dựng AST bỏ tick âm, tên rỗng, sắp theo tick).
- **`ast.warnings`:** `[ { "when": "biểu thức", "code": "WARN_XXX", "message": "..." } ]` — thêm cảnh báo khi `when` đúng (khoá dịch `warn.WARN_XXX` phải có trong `locales/`).
- **`tracks.let`:** `{ "tên": "biểu thức" }` — biến riêng của mỗi track, đánh giá một lần (vd. insert mixer của kênh).
- **`tracks.automation`:** `[ { "kind": "volume|pan|mute", "each", "as", "filter", "inner"?, "tick", "value" } ]` — mỗi luật góp điểm vào lane `kind` của track; engine sắp theo tick (trùng tick: điểm sau thắng), đổi tick theo `ppq`/`timeUnit`, điền `timeSeconds`. `volume` = gain tuyến tính (1 = 0 dB), `pan` ∈ [−1, 1].
- **`ast.sourceFormat`** (`[a-z0-9_]{1,24}`) và **`ast.sourceVersion`** (biểu thức) ghi vào `meta`.
- **`ast.allowEmpty`** (boolean, mặc định `false`): cho phép AST không có nốt (giữ track rỗng, `pitchRange` 60–60, thời lượng 0) thay vì `ERR_NO_NOTES`; chỉ dùng cho schema giai đoạn 1 của định dạng đóng chưa đọc được nốt (Cubase), kèm một `WARN_*` nói rõ điều chưa đọc.

- `timeUnit: ticks` → chia cho `ppq` rồi đổi sang 960; `beats` → nhân 960.
- `tempo` có thể là mảng nhiều luật. Không có tempo trong file → `tempoSource: "fallback"` + cảnh báo `WARN_TEMPO_FALLBACK`; truyền `options.tempoOverride` để thay.
- `velocity` mặc định 100 nếu không khai báo.

## Quy trình viết schema cho `.bwproject` (khi đã có file mẫu)
1. Dùng `readBinary(buf, schemaTamThoi)` để chỉ đọc phần đầu (header, bảng chunk) và in `root`.
2. Mở rộng dần `fields`; mỗi bước kiểm `bytesRead`.
3. Khi đã thấy mảng nốt/tempo, thêm mục `ast`, rồi so với `.dawproject` xuất từ cùng dự án bằng `compareAST`.
