---
doc: WIDGET-REVAMP.md
doc_title: "Tu sửa widget và mở rộng sáng tạo (đợt 2026-11-26)"
section: "4.2 Bút và Cọ trên sân khấu (T-135)"
path: "4. Sáng tạo tự do: Hình, Bút, Gắn nhạc nhanh (D-74) > 4.2 Bút và Cọ trên sân khấu (T-135)"
chunk: 4-2-but-va-co-tren-san-khau-t-135.md
source_lines: 118-128
source_sha1: 43d1a5d710
ids: []
---
### 4.2 Bút và Cọ trên sân khấu (T-135)

**Đã làm 2026-11-29** (`DrawLayer.tsx`, `lib/penPath.ts`). Khác bản thiết kế dưới đây: thanh công cụ nằm ở dòng thông số trên khung (cạnh bộ chọn tỉ lệ) thay vì góc sân khấu, và có ô màu nét / màu tô / độ dày ngay trên thanh cho lớp mới (sửa lớp đã vẽ ở cột phải). Nét cọ khớp Bézier bằng Catmull–Rom sau RDP. Lớp đang xoay, có cha, có chuyển động hoặc có hoạt hình vị trí/cỡ/tỉ lệ thì nét mới luôn thành lớp mới (thêm vào sẽ lệch chỗ). Chữ nhật/Elip vẽ xong về công cụ Chọn. Sửa điểm: kéo điểm neo, tay nắm (Alt: một bên), Delete xoá điểm; chưa thêm điểm giữa đoạn.

Thanh công cụ nhỏ ở góc sân khấu của thẻ Chỉnh sửa: **Chọn (V) · Bút (P) · Cọ (B) · Hình chữ nhật (M) · Elip (L)**.

- **Bút:** nhấp đặt điểm, kéo để ra tay nắm cong; nhấp điểm đầu để khép; Enter/Esc kết thúc. Sửa điểm: nhấp đúp lớp Hình để vào chế độ sửa điểm.
- **Cọ:** kéo tay vẽ tự do; khi thả, nét được làm gọn (Ramer–Douglas–Peucker) rồi khớp thành Bézier, lưu như đường của Bút. Bề rộng nét cố định trong bản đầu; nét có độ dày thay đổi theo áp lực bút để bản sau.
- Đang vẽ mà chưa chọn lớp Hình thì tạo lớp mới; đang chọn lớp Hình thì thêm đường vào lớp đó. Nút **Lớp mới** trên thanh công cụ để tách phần (ví dụ mắt trái, mắt phải) thành lớp riêng, rồi gom bằng precomp (Ctrl+G) như hiện nay.
- Lựa chọn của thanh công cụ (màu tô, màu nét, độ dày) là mặc định cho đường tiếp theo, chỉnh ở cột phải như mọi thuộc tính.
