[English](https://github.com/dawviz/dawviz/blob/main/CONTRIBUTING.md) | **Tiếng Việt**

# Đóng góp cho DAW Visualizer

Cảm ơn bạn đã quan tâm! Toàn bộ mã và tài liệu của dự án là **công khai**, và bạn không nhất thiết phải viết mã mới giúp được.

| Bạn muốn… | Làm gì |
| :--- | :--- |
| Sửa lỗi chính tả, làm rõ tài liệu | Sửa tệp `.md` trong [`docs/`](docs/README.md) (nút "Chỉnh sửa trang này" trên trang web tài liệu mở đúng tệp), rồi mở pull request |
| Dịch giao diện sang ngôn ngữ mới | Làm theo [docs/I18N.md](docs/I18N.md): thêm `locales/<mã>.json` và một dòng trong `locales/index.json`, rồi chạy `npm run i18n:check` |
| Báo lỗi đọc tệp dự án | [Mở issue](https://github.com/dawviz/dawviz/issues/new/choose) kèm **định dạng, phiên bản DAW** và, nếu được phép công khai, một tệp mẫu nhỏ; ghi kết quả mong đợi (ví dụ BPM, số nốt) |
| Gửi dự án mẫu | Dùng [mẫu gửi tệp](https://github.com/dawviz/dawviz/issues/new?template=sample-file.yml): ghi DAW và phiên bản, xác nhận bạn có quyền chia sẻ và có cho công khai hay không. Đang cần nhất: dự án Logic Pro, Pro Tools, Cubase và FL Studio, dự án Ableton hoặc Bitwig có nhịp lạ, dự án có automation âm lượng/pan |
| Đóng góp preset, hiệu ứng, tài nguyên | Xem [docs/COMMUNITY-CONTENT.md](docs/COMMUNITY-CONTENT.md) và repo [dawviz-community](https://github.com/dawviz/dawviz-community); mọi bài gửi được kiểm duyệt viên cộng đồng duyệt |
| Trở thành kiểm duyệt viên | Sau ít nhất 3 đóng góp được merge, nhờ một reviewer hoặc maintainer đề cử ([mẫu đề cử](https://github.com/dawviz/dawviz/issues/new?template=nominate-moderator.yml)) |
| Sửa lỗi, thêm tính năng | Đọc [AI_CONTEXT.md](AI_CONTEXT.md), rồi [ARCHITECTURE.md](ARCHITECTURE.md) và đúng mảnh tài liệu của phần bạn sửa; sau đó [mở issue](https://github.com/dawviz/dawviz/issues/new/choose) hoặc pull request |

Câu hỏi và ý tưởng: [Discussions](https://github.com/dawviz/dawviz/discussions).

## Thiết lập

```bash
npm install            # Node >= 22.18
npm run dev            # chạy ứng dụng web (Vite), mở địa chỉ hiện ra
npm test               # parser, Render Core và logic ứng dụng (không cần trình duyệt)
npm run test:components  # test thành phần React (Vitest)
npm run i18n:check     # kiểm các tệp ngôn ngữ
npm run docs:sync      # sinh lại SKELETON, mục lục, kiểm liên kết
npm run docs:site      # dựng trang web tài liệu vào dist-docs/
```

## Quy tắc cho pull request

1. **Mã và tài liệu đổi cùng nhau.** Đổi hành vi thì cập nhật tài liệu gốc trong `docs/` (không sửa tay `docs/split/**`, `SKELETON.md` hay khối mục lục trong `AI_CONTEXT.md`), rồi chạy `npm run docs:sync`. Thay đổi người dùng thấy trong app (nút, ô, phím tắt) thì sửa hướng dẫn trong [`docs/manual/`](docs/manual/README.md) **cả hai thứ tiếng**. CI chạy `npm run docs:check` và sẽ báo nếu bạn quên hoặc có liên kết hỏng.
2. **Có test.** Hàm thuần: `node --test`; giao diện: Vitest. Chạy không được thì nói rõ trong PR.
3. **Không đoán điều chưa kiểm.** Giữ nhãn `[VERIFY]`/`[PROVISIONAL]` cho tới khi có dữ liệu thật; giới hạn đã chốt nằm ở [ARCHITECTURE.md](ARCHITECTURE.md) mục 6 và [PROGRESS.md](PROGRESS.md) mục 2.
4. **Mọi chuỗi giao diện qua i18n**; lỗi/cảnh báo của thư viện dịch theo mã.
5. **Không thêm phụ thuộc** vào `packages/*` (parser và i18n không phụ thuộc thư viện ngoài).
6. **Đừng đưa dữ liệu riêng tư vào repo**: khoá, đường dẫn trên máy bạn, tệp dự án nhạc không được phép công khai. Tệp mẫu chỉ thêm vào `test/fixtures` khi bạn có quyền công khai, và ghi rõ nguồn trong PR.
7. **Gộp qua merge queue.** PR đã duyệt và xanh thì vào hàng đợi (`gh pr merge <N> --auto`); hàng đợi chạy lại CI trên `main` mới nhất và tự gộp nếu vẫn xanh. Trước khi push, chạy `npm run docs:sync`, `npm run typecheck` và test của phần bạn sửa để CI không đỏ vì lỗi bắt được ngay trên máy.
8. **Ngôn ngữ.** Mã, tên biến, mã lỗi bằng tiếng Anh. Hướng dẫn sử dụng và tệp cho người đóng góp (README, CONTRIBUTING) có cả tiếng Anh và tiếng Việt. Tài liệu sản phẩm và thiết kế (`docs/product`, `docs/design`, `PROGRESS.md`…) viết bằng tiếng Việt; issue và PR viết tiếng Anh cũng được.

## Giấy phép

Dự án dùng **Apache License 2.0** ([LICENSE](LICENSE)) cho mã, tài liệu và bản dịch. Khi gửi pull request, bạn đồng ý đóng góp của mình được cấp phép theo cùng giấy phép (Điều 5 của Apache-2.0; không cần ký CLA).

**DCO (Developer Certificate of Origin):** mọi commit phải có dòng `Signed-off-by: Tên <email>`, thêm tự động bằng `git commit -s`. Dòng này xác nhận bạn có quyền gửi đóng góp theo [DCO 1.1](https://developercertificate.org/). CI (workflow `DCO`) từ chối PR có commit thiếu dòng này; sửa nhanh bằng `git rebase --signoff <base>`. Cách dự án chống spam: [docs/COMMUNITY-MODERATION.md](docs/COMMUNITY-MODERATION.md). Preset và tài nguyên mang giấy phép SPDX riêng ghi trong tệp. Tệp mẫu trong `test/fixtures` có nguồn riêng, xem [test/fixtures/README.md](test/fixtures/README.md).
