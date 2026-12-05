---
doc: WIDGET-REVAMP.md
doc_title: "Tu sửa widget và mở rộng sáng tạo (đợt 2026-11-26)"
section: "8. Vấn đề mở"
path: "8. Vấn đề mở"
chunk: 8-van-de-mo.md
source_lines: 227-232
source_sha1: 43d1a5d710
ids: []
---
## 8. Vấn đề mở

- Cọ có độ dày theo áp lực bút (Pointer Events `pressure`): cần lưu bề rộng theo từng điểm; để sau T-135.
- Mặt nạ xuyên precomp và lồng mặt nạ: chưa làm, chờ nhu cầu thật.
- ~~Bản nhạc khuông chạy liên tục: cần đo trước (xem T-132).~~ Đã đo (T-163, [SPIKE-4 §6 S6](../../spikes/SPIKE-4-NOTATION.md)): bài 9 phút dày nốt dựng 0,6 s, layout 3,6 MB; sửa vòng lặp O(n) mỗi khung bằng chỉ mục theo x (1 ms → 0,05 ms/khung). Giới hạn đã đo: tới ~10 phút/11.000 nốt; dài hơn thì chưa thử.
- Có nên ẩn hẳn các loại widget chữ đã chuyển được khỏi menu Thêm (chỉ còn qua mẫu của Ô chữ)? Quyết sau khi người dùng thử menu nhóm mới.
