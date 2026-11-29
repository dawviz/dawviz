---
doc: CLOSED-DAW-FORMATS.md
doc_title: "Logic Pro, Pro Tools, Cubase: định dạng đóng và kế hoạch đọc bằng schema **[ĐỀ XUẤT, D-80]**"
section: "1. Nguyên tắc (D-80)"
path: "1. Nguyên tắc (D-80)"
chunk: 1-nguyen-tac-d-80.md
source_lines: 5-13
source_sha1: 7558ff47a7
ids: [D-28, D-62, D-80, WARN_TEMPO_FALLBACK]
---
## 1. Nguyên tắc (D-80)

1. **Chỉ đọc để hiểu, không chép mã.** DawViz dùng Apache-2.0. Các repo dưới đây chỉ được đọc để hiểu bố cục byte. Không dịch hay dán mã của chúng vào DawViz, kể cả repo MIT. Tài liệu và schema mô tả định dạng bằng lời của ta; hằng số và offset là sự kiện về định dạng nên ghi được.
2. **Đọc bằng schema JSON trên engine nhị phân** (D-28, như `.flp` ở D-62), không viết parser riêng trong `packages/*`. Phần engine còn thiếu thì thêm dưới dạng khai báo có giới hạn (mục 5). Không thêm phụ thuộc.
3. **Tệp mẫu của bên thứ ba không vào repo.** Mẫu MIT/LGPL chỉ dùng để thử trên máy. Test trong repo dùng tệp tổng hợp do test tự dựng, theo cách T-13b. Tệp thật do người dùng đóng góp chỉ vào `test/fixtures/third-party/` (gitignore), test tự bỏ qua khi thiếu.
4. **Không đoán ngầm.** Thứ chưa giải mã (tempo của Pro Tools, nốt của Cubase…) thì cảnh báo có mã và dùng `tempoOverride` hoặc `WARN_TEMPO_FALLBACK` sẵn có, không bịa giá trị.
5. **Đường thay thế luôn được nêu:** Cubase Pro/Artist từ 14.0.20 xuất được **DAWproject**, DawViz đã đọc định dạng này. Bản xuất đó không có tempo track và MIDI CC. Mọi DAW đều xuất được MIDI.
6. "Logic Pro", "Pro Tools", "Cubase", "Nuendo" là nhãn hiệu của chủ sở hữu tương ứng. DawViz không liên kết với Apple, Avid hay Steinberg.
