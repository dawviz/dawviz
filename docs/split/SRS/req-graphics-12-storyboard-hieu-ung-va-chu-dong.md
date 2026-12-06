---
doc: SRS.md
doc_title: "ĐẶC TẢ YÊU CẦU PHẦN MỀM (SOFTWARE REQUIREMENTS SPECIFICATION - SRS)"
section: "REQ-GRAPHICS-12: Storyboard, hiệu ứng và chữ động"
path: "3. YÊU CẦU CHỨC NĂNG CHI TIẾT (FUNCTIONAL REQUIREMENTS) > 3.8. Tùy biến, hiệu ứng và biểu thức (D-38, D-39, D-40) > REQ-GRAPHICS-12: Storyboard, hiệu ứng và chữ động"
chunk: req-graphics-12-storyboard-hieu-ung-va-chu-dong.md
source_lines: 935-938
source_sha1: 2c98992118
ids: [D-66, REQ-GRAPHICS-12, WARN_ANIM_ELEMENT]
---
#### REQ-GRAPHICS-12: Storyboard, hiệu ứng và chữ động
* **1.0:** mô hình `SceneDocument` có lớp và phần tử (NoteLayer, Widget, Sprite, Text, Shape, ParticleEmitter); keyframe theo `sec`, `beat`, `bar.beat`, `tick`; bindings dữ liệu nhạc; các hiệu ứng nhãn `v1.0` trong ANIMATION-CATALOG dưới dạng preset `effect`; text animator cơ bản (typewriter, range selector, stagger, counter); chỉnh keyframe qua bảng thuộc tính. **1.1:** timeline nhiều lớp đầy đủ, hiệu ứng nhãn `v1.1` (gồm WebGL sau Spike T-27), text animator nâng cao.
* **Hiện trạng (T-22 bản 1.1, D-66, 2026-12-06):** animate từng phần tử bên trong widget bằng khoá `el:<loại>[…].<thuộc tính>` (cột Phổ tần, track Piano Roll, ký tự/từ/dòng Ô chữ; màu, độ đục, dời, tỉ lệ, xoay) kèm lệch thời gian `stagger`; giá trị keyframe, Theo nhạc hoặc biểu thức (`index`, `count`); tối đa 256 phần tử mỗi bộ chọn, chung trần 24 hoạt hình; khoá sai → `WARN_ANIM_ELEMENT`. Preview và Export dùng cùng primitive.
