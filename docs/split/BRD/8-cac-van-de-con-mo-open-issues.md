---
doc: BRD.md
doc_title: "TÀI LIỆU YÊU CẦU NGHIỆP VỤ (BUSINESS REQUIREMENTS DOCUMENT - BRD)"
section: "8. CÁC VẤN ĐỀ CÒN MỞ (OPEN ISSUES)"
path: "8. CÁC VẤN ĐỀ CÒN MỞ (OPEN ISSUES)"
chunk: 8-cac-van-de-con-mo-open-issues.md
source_lines: 306-320
source_sha1: 963388a2c3
ids: [D-01, D-40, D-41, D-42, D-43, D-44, D-45, D-60, D-63, D-80, D-85, KPI-01, KPI-06, OI-01, OI-02, OI-03, OI-04, OI-05, OI-06, OI-07, OI-08, OI-09, OI-10, OI-11, OI-12, OI-13, OI-14, OI-15, OI-16, OI-17, OI-18, OI-19, OI-20, OI-21, P-01, P-13, REQ-FMT-09, SOI-20, WARN_NOTATION_OFFGRID]
---
## 8. CÁC VẤN ĐỀ CÒN MỞ (OPEN ISSUES)

| Mã | Nội dung | Người/giai đoạn xử lý |
| :--- | :--- | :--- |
| **OI-01** | Thu thập bộ file mẫu thật để kiểm chứng parser và đo KPI-01. **Đã có:** Ableton 9.1 (`.als` + `.alp`), 12.4 (`.als`), Reaper 7.85 (2 dự án có MIDI nhúng, 1 dự án tham chiếu `.mid` ngoài kèm file `.mid`, 5 template), ví dụ `.dawproject` chính thức. **Còn thiếu:** `.dawproject` xuất thật (Bitwig/Studio One), Ableton 10/11, Reaper 6, `.alp` bản mới, clip lặp/`StartRelative ≠ 0`/nhịp ≠ 4/4, MIDI xuất từ DAW làm tham chiếu. **v1.1:** xử lý qua Chương trình tệp mẫu (D-45). | Dev/QA — trước khi hoàn tất parser |
| **OI-02** | Xác định cấu hình Máy chuẩn RM-1 thật và chạy benchmark để chốt các giá trị **[PROVISIONAL]**. **v1.1:** đo trong M5, trước khi phát hành 1.0. | Dev — spike kỹ thuật |
| **OI-03** | Kiểm tra mức hỗ trợ WebCodecs (video và audio) trên Firefox và Safari bằng thử nghiệm thực tế. **v1.1:** 1.0/1.1 chạy theo khả năng phát hiện được; kiểm thử thật trước khi phát hành 1.0 và ghi vào hạn chế đã biết (D-44). | Dev |
| **OI-06** | Đánh giá lại D-01 (Silent AAC) khi có phản hồi thực tế từ các nền tảng. **v1.1:** giữ mặc định TẮT; xem lại sau phản hồi của 1.0. | Product |
| **OI-12** | Cách đếm beat/bar trong nhịp ghép: **Reaper đã xác nhận** đếm theo mẫu số (12/8 @120 BPM: `1.12.68` = 2,920 s). Còn đối chiếu Ableton, Bitwig và nhịp 5/4... bằng file thật. **v1.1:** Chương trình tệp mẫu (D-45). | Dev/QA |
| **OI-14** | Chiều pan và nghĩa giá trị mute chưa kiểm bằng tệp thật (hệ số nội suy volume `gain^0,22` và shape 0/2/3/4/5 của Reaper đã kiểm). Automation âm lượng/pan của Ableton và DAWproject đã đọc (T-42, T-66) nhưng nhánh Ableton mới kiểm bằng tệp tổng hợp (chưa có tệp thật có automation mixer); `.dawproject` xuất từ Bitwig chưa có `Points` để đối chiếu. **v1.1:** Chương trình tệp mẫu (D-45). | Dev/QA |
| **OI-19** | `.flp`, còn cần tệp mẫu (danh sách cho người thử ở `docs/spikes/SPIKE-3-FLP.md` §6b): (a) công thức đoạn cong của tempo automation và giới hạn thang tempo (`bpm = 60 + 120·v`, đoạn thẳng và đoạn giữ đã kiểm trên 4 tệp); (b) đường cong volume của chính kênh và chiều pan (volume insert đã kiểm trên 5 mức dB, T-76); (c) nơi FL 25/26 lưu liên kết kênh → insert (hiện ghép theo tên) **[VERIFY]**; (d) chọn arrangement khi có nhiều arrangement (hiện lấy cái đầu); (e) ngữ nghĩa sự kiện `0` (bật/tắt kênh). **Đã chốt:** pattern không lặp khi kéo dài clip (FLP-L1); ranh giới clip 32 → 60 byte ở FL 20.99 theo dawVert, FL 22–23 không cần thêm mẫu; **không đọc màu kênh** (màu mặc định của FL như nhau cho mọi kênh, dùng bảng màu DawViz; chủ dự án 2026-12-03); không đọc automation tham số plugin, mute, filter. Xem SPIKE-3 §5. | Dev + chủ dự án |
| **OI-20** | Widget Bản nhạc (D-63, đã làm): (a) giấy phép bảng glyph: **đã chốt 2026-11-21** (v1.10, `docs/spikes/SPIKE-4-NOTATION.md` §8); (b) nhạc chơi tự do (không click) viết sai nhịp: cần dò phách, hiện chỉ cảnh báo `WARN_NOTATION_OFFGRID`; (c) điệu thức trưởng/thứ cùng hoá biểu đôi khi nhầm (Chopin Op. 9/2 ra Đô thứ thay Mi giáng trưởng; hoá biểu vẫn đúng); (d) chưa có 8va, ký hiệu hợp âm, tên nốt, dấu động, cuộn ngang (phông SMuFL người dùng đã xong 2026-12-03, T-94, D-85); (e) bản phát hành chính thức. Xem SPIKE-4 §6, §8. | Dev + chủ dự án |
| **OI-21** | Tệp thật cho Logic/Pro Tools/Cubase (D-80): (a) dự án Logic có vùng lặp và nhiều bản thay thế; (b) phiên Pro Tools 2023+ có tempo khác 120 và đổi nhịp (tempo PT chưa ai giải mã); (c) dự án Cubase 12–14 có nốt biết trước kèm DAWproject/MIDI xuất cùng dự án (nốt Cubase chưa giải mã). | Chủ dự án / người dùng | Trước khi bỏ nhãn [VERIFY] của REQ-FMT-09…11 |

**Đã đóng và xóa khỏi bảng 2026-12-03** (số không dùng lại): OI-04, OI-08 (để 1.2, §4.4, T-46); OI-05 (bộ mẫu MIDI tự tạo 56 đoạn, 420 hợp âm có đáp án; KPI-06 nhóm triad + seventh: Sustained 99,4 %, Strike 90,0 %; `docs/spikes/SPIKE-6-CHORD-KPI.md`); OI-07 (T-40: build và CI dừng khi gói đi kèm thiếu hoặc sai giấy phép; giấy phép phông đóng gói kèm); OI-09, OI-10, OI-16 (D-44; phần làm tiếp nằm ở lộ trình 1.2, §4.4, T-43); OI-11 (D-40; P-01…P-13 đã làm); OI-13 (quy trình: D-42, D-43; phông: 1.0 người dùng nạp phông riêng, 1.1 có gói phông Noto cộng đồng cho Nhật, Trung, Hàn, Ả Rập, Hebrew, Thái, Devanagari trong repo `dawviz/dawviz-community`; chữ từ phải sang trái chuyển sang SRS SOI-20); OI-15 (`docs/design/CUSTOMIZATION.md` mục 2); OI-17 (D-41); OI-18 (D-60, T-73).
