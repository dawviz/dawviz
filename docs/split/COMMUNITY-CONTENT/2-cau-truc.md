---
doc: COMMUNITY-CONTENT.md
doc_title: "Tài nguyên (assets) và bộ kiểu (presets) do cộng đồng đóng góp"
section: "2. Cấu trúc"
path: "2. Cấu trúc"
chunk: 2-cau-truc.md
source_lines: 10-24
source_sha1: 8ec285cc23
ids: []
---
## 2. Cấu trúc

```text
presets/
  schema/note-style.schema.json   JSON Schema cho preset kiểu nốt
  note-style/<slug>.json          một preset một tệp (cũng vậy: scene/, easing/, particle/, note-transition/)
  <loại>/<slug>.preview.png       ảnh xem trước tuỳ chọn (PNG ≤ 256 KiB, cạnh ≤ 640 px)
trust.json                        mức tin cậy (người duy trì giữ), xem mục 6
assets/
  fonts/<slug>/                   phông + LICENSE + meta.json
  backgrounds/<slug>/             ảnh nền + LICENSE + meta.json
```

Cây trên là cấu trúc của repo cộng đồng; `index.json` (danh mục sinh tự động, có băm SHA-256 từng tệp) nằm ở gốc repo đó.
