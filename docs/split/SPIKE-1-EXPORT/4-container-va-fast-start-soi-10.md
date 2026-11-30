---
doc: SPIKE-1-EXPORT.md
doc_title: "Spike 1: Đường ống xuất video (Export Pipeline)"
section: "4. Container và fast-start (SOI-10)"
path: "4. Container và fast-start (SOI-10)"
chunk: 4-container-va-fast-start-soi-10.md
source_lines: 32-37
source_sha1: c942b63aec
ids: [SOI-10]
---
## 4. Container và fast-start (SOI-10)

* `fastStart: false` → bố cục `ftyp mdat moov` (không fast-start; `moov` ở cuối tệp).
* `fastStart: 'in-memory'` → bố cục `ftyp moov mdat` (**fast-start đạt**; phát được ngay khi đang tải).
* Ghi thẳng xuống đĩa kết hợp fast-start: chưa kết luận ở spike. **Cập nhật 2026-11-30 (T-09):** Mediabunny 1.66 có `fastStart: 'reserve'` (dành chỗ `moov` ở đầu tệp, ghi vào sau; cần `maximumPacketCount` của mọi track); app dùng nó khi ghi thẳng đĩa (xem Technical Design §7.4). Test node với Mediabunny thật qua `StreamTarget` cho `ftyp moov mdat`; chưa đo trên Chrome với File System Access và tệp lớn.
