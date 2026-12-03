# Văn bản giấy phép thay thế

Gói npm chạy trong ứng dụng web mà bản phát hành npm không kèm tệp giấy phép (chỉ ghi `"license"` trong package.json và README).
`scripts/gen-third-party.mjs` dùng tệp `<tên gói>.txt` ở đây thay cho tệp thiếu. Chỉ thêm khi package.json và README của gói cùng ghi giấy phép đó.

- `brotli.txt`, `dfa.txt`: MIT, tác giả Devon Govett (package.json `author`, README "License: MIT"); phụ thuộc của fontkit (D-85).
