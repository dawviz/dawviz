---
doc: COMMUNITY-CONTENT.md
doc_title: "Tài nguyên (assets) và bộ kiểu (presets) do cộng đồng đóng góp"
section: "1. Hiện trạng và mục tiêu"
path: "1. Hiện trạng và mục tiêu"
chunk: 1-hien-trang-va-muc-tieu.md
source_lines: 5-9
source_sha1: 8ec285cc23
ids: []
---
## 1. Hiện trạng và mục tiêu

* **Đã tách (T-16, 2026-12-02):** nội dung cộng đồng ở repo riêng [dawviz/dawviz-community](https://github.com/dawviz/dawviz-community): `presets/scene/` (phong cách video), `presets/note-style/`, `assets/`, `index.json` ở gốc (sinh tự động, có băm SHA-256) và CI kiểm bằng bộ kiểm của repo chính. Cộng đồng đóng góp bằng pull request vào repo đó.
* **Repo chính** chỉ giữ bộ dựng sẵn mà ứng dụng và test cần: `presets/scene/paper-16x9.json` (phong cách Bản in mặc định), `paper-1x1.json` (test vẽ), `presets/note-style/` (kiểu nốt dựng sẵn) và `presets/schema/`. Hai bản Paper này không nằm trong danh mục cộng đồng, nên Thư viện không hiện trùng với phong cách dựng sẵn.
