---
doc: SPIKE-6-CHORD-KPI.md
doc_title: "Spike 6: đo KPI-06 (độ chính xác hợp âm) trên bộ mẫu MIDI tự tạo"
section: "7. Cách chạy"
path: "7. Cách chạy"
chunk: 7-cach-chay.md
source_lines: 67-72
source_sha1: 867f41a180
ids: [KPI-06]
---
## 7. Cách chạy

```bash
node --test packages/render-core/test/chord-kpi.test.ts   # khẳng định KPI-06 ≥ 90% cả hai chế độ (nằm trong npm test)
node scripts/chord-kpi/run.mjs [--no-write] [--wrong]      # bảng theo thể loại, ghi bộ mẫu .mid + JSON, liệt kê chỗ sai
```
